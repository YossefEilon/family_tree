import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { toVisualRtl } from "@/lib/bidi";
import {
  computeOgStats,
  findOgPerson,
  findOgStory,
  formatPersonYearsHe,
  getOgGraph,
} from "@/lib/og-data";
import { getCameoAvatarUrl, getRealPortraitCandidates } from "@/lib/portraits";

export const runtime = "nodejs";

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const CACHE_CONTROL = "public, max-age=86400, s-maxage=86400";

let cachedRegularFont: Buffer | null = null;
let cachedBoldFont: Buffer | null = null;

function getFonts(): { regular: Buffer; bold: Buffer } {
  if (!cachedRegularFont) {
    cachedRegularFont = fs.readFileSync(
      path.join(process.cwd(), "app", "api", "og", "fonts", "Heebo-Regular.ttf")
    );
  }
  if (!cachedBoldFont) {
    cachedBoldFont = fs.readFileSync(
      path.join(process.cwd(), "app", "api", "og", "fonts", "Heebo-Bold.ttf")
    );
  }
  return { regular: cachedRegularFont, bold: cachedBoldFont };
}

function resolvePublicFile(publicPath: string): string | null {
  const publicDir = path.resolve(process.cwd(), "public");
  const normalized = publicPath.replace(/^\/+/, "");
  const resolved = path.resolve(publicDir, normalized);
  if (!resolved.startsWith(publicDir + path.sep) && resolved !== publicDir) {
    return null;
  }
  return fs.existsSync(resolved) ? resolved : null;
}

async function bufferToPngDataUrl(
  input: Buffer,
  resize?: { width: number; height: number; fit?: "cover" | "contain" }
): Promise<string> {
  let pipeline = sharp(input);
  if (resize) {
    pipeline = pipeline.resize(resize.width, resize.height, {
      fit: resize.fit ?? "cover",
      background: { r: 245, g: 243, b: 255, alpha: 0 },
    });
  }
  const png = await pipeline.png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function loadPublicImageDataUrl(
  publicPath: string,
  resize?: { width: number; height: number; fit?: "cover" | "contain" }
): Promise<string | null> {
  const filePath = resolvePublicFile(publicPath);
  if (!filePath) return null;
  try {
    const raw = fs.readFileSync(filePath);
    return await bufferToPngDataUrl(raw, resize);
  } catch {
    return null;
  }
}

async function loadCandidateImageDataUrl(src: string, size = 320): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith("/")) {
    return loadPublicImageDataUrl(src, { width: size, height: size, fit: "cover" });
  }
  if (src.startsWith("data:image/")) {
    const commaIdx = src.indexOf(",");
    if (commaIdx === -1) return null;
    try {
      const buf = Buffer.from(src.slice(commaIdx + 1), "base64");
      return await bufferToPngDataUrl(buf, { width: size, height: size, fit: "cover" });
    } catch {
      return null;
    }
  }
  if (src.startsWith("https://") || src.startsWith("http://")) {
    try {
      const res = await fetch(src, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      return await bufferToPngDataUrl(buf, { width: size, height: size, fit: "cover" });
    } catch {
      return null;
    }
  }
  return null;
}

function truncateText(text: string, maxLen: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1).trimEnd()}…`;
}

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "linear-gradient(135deg, #F5F3FF 0%, #EEF2FF 100%)",
        padding: 28,
        fontFamily: "Heebo",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          borderRadius: 28,
          border: "4px solid #F59E0B",
          background: "rgba(255, 255, 255, 0.78)",
          boxShadow: "0 20px 50px rgba(79, 70, 229, 0.12)",
          padding: "42px 52px",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function BrandFooter({
  treeDataUrl,
  label,
}: {
  treeDataUrl: string | null;
  label: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        borderTop: "2px solid rgba(245, 158, 11, 0.35)",
        paddingTop: 20,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 22,
          fontWeight: 700,
          color: "#6366F1",
        }}
      >
        family-tree-kappa-wine.vercel.app
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 26,
            fontWeight: 700,
            color: "#4F46E5",
          }}
        >
          {toVisualRtl(label)}
        </div>
        {treeDataUrl ? (
          <img
            src={treeDataUrl}
            width={48}
            height={48}
            style={{ borderRadius: 12, objectFit: "contain" }}
          />
        ) : null}
      </div>
    </div>
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const personId = searchParams.get("person")?.trim() || null;
  const storyParam = searchParams.get("story")?.trim() || null;

  const { regular, bold } = getFonts();
  const treeDataUrl = await loadPublicImageDataUrl("/assets/ui/eilon-tree.webp", {
    width: 240,
    height: 240,
    fit: "contain",
  });

  const fonts = [
    { name: "Heebo", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Heebo", data: bold, weight: 700 as const, style: "normal" as const },
  ];

  // Mode 1: ?story=<id>
  if (storyParam) {
    const story = findOgStory(storyParam);
    if (story) {
      const [coverDataUrl, stampDataUrl] = await Promise.all([
        loadPublicImageDataUrl(story.entry.coverSrc, { width: 380, height: 380, fit: "cover" }),
        loadPublicImageDataUrl(story.stampSrc, { width: 120, height: 120, fit: "contain" }),
      ]);

      const image = new ImageResponse(
        (
          <CardShell>
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 44,
                flex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  flex: 1,
                  gap: 18,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    background: "#EEF2FF",
                    border: "2px solid #F59E0B",
                    borderRadius: 999,
                    padding: "8px 22px",
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#4F46E5",
                  }}
                >
                  {toVisualRtl(truncateText(story.entry.eyebrow.he, 46))}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 52,
                    fontWeight: 700,
                    color: "#4F46E5",
                    lineHeight: 1.15,
                  }}
                >
                  {toVisualRtl(truncateText(story.entry.title.he, 36))}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 28,
                    fontWeight: 400,
                    color: "#312E81",
                    lineHeight: 1.3,
                  }}
                >
                  {toVisualRtl(truncateText(story.entry.subtitle.he, 54))}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  position: "relative",
                  width: 340,
                  height: 340,
                  flexShrink: 0,
                }}
              >
                {coverDataUrl ? (
                  <img
                    src={coverDataUrl}
                    width={340}
                    height={340}
                    style={{
                      borderRadius: 24,
                      border: "5px solid #F59E0B",
                      objectFit: "cover",
                    }}
                  />
                ) : null}
                {stampDataUrl ? (
                  <img
                    src={stampDataUrl}
                    width={104}
                    height={104}
                    style={{
                      position: "absolute",
                      bottom: -16,
                      left: -16,
                      borderRadius: 999,
                      border: "3px solid #F59E0B",
                      background: "#F5F3FF",
                      objectFit: "contain",
                    }}
                  />
                ) : null}
              </div>
            </div>

            <BrandFooter treeDataUrl={treeDataUrl} label="כרוניקות משפחת אילון" />
          </CardShell>
        ),
        {
          width: OG_WIDTH,
          height: OG_HEIGHT,
          fonts,
          headers: { "Cache-Control": CACHE_CONTROL },
        }
      );
      return image;
    }
  }

  const graph = await getOgGraph();

  // Mode 2: ?person=<id>
  if (personId) {
    const found = findOgPerson(graph, personId);
    if (found) {
      const { person, generation } = found;
      const realCandidates = getRealPortraitCandidates(person);
      const cameo =
        getCameoAvatarUrl(person.gender, generation, person.birthYear ?? person.birthDate) ??
        "/assets/ui/avatar-ancestor-male.webp";

      let avatarDataUrl: string | null = null;
      for (const candidate of [...realCandidates, cameo]) {
        avatarDataUrl = await loadCandidateImageDataUrl(candidate, 320);
        if (avatarDataUrl) break;
      }

      const yearsText = formatPersonYearsHe(person);
      const birthplaceText = person.birthCountry?.trim() || "";
      const roleText = person.role?.trim() || "";

      const image = new ImageResponse(
        (
          <CardShell>
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 48,
                flex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  flex: 1,
                  gap: 16,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  {roleText ? (
                    <div
                      style={{
                        display: "flex",
                        background: "#FEF3C7",
                        border: "2px solid #F59E0B",
                        borderRadius: 999,
                        padding: "6px 18px",
                        fontSize: 22,
                        fontWeight: 700,
                        color: "#92400E",
                      }}
                    >
                      {toVisualRtl(truncateText(roleText, 24))}
                    </div>
                  ) : null}
                  <div
                    style={{
                      display: "flex",
                      background: "#4F46E5",
                      borderRadius: 999,
                      padding: "6px 22px",
                      fontSize: 24,
                      fontWeight: 700,
                      color: "#FFFFFF",
                    }}
                  >
                    {toVisualRtl(`דור ${generation}`)}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    fontSize: 60,
                    fontWeight: 700,
                    color: "#4F46E5",
                    lineHeight: 1.12,
                  }}
                >
                  {toVisualRtl(truncateText(person.name, 28))}
                </div>

                {yearsText ? (
                  <div
                    style={{
                      display: "flex",
                      fontSize: 32,
                      fontWeight: 700,
                      color: "#312E81",
                    }}
                  >
                    {toVisualRtl(yearsText)}
                  </div>
                ) : null}

                {birthplaceText ? (
                  <div
                    style={{
                      display: "flex",
                      fontSize: 28,
                      fontWeight: 400,
                      color: "#4338CA",
                    }}
                  >
                    {toVisualRtl(`ארץ לידה: ${truncateText(birthplaceText, 30)}`)}
                  </div>
                ) : null}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 300,
                  height: 300,
                  borderRadius: 999,
                  border: "7px solid #F59E0B",
                  background: "#EEF2FF",
                  boxShadow: "0 14px 34px rgba(79, 70, 229, 0.18)",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                {avatarDataUrl ? (
                  <img
                    src={avatarDataUrl}
                    width={286}
                    height={286}
                    style={{ borderRadius: 999, objectFit: "cover" }}
                  />
                ) : null}
              </div>
            </div>

            <BrandFooter treeDataUrl={treeDataUrl} label="משפחת אילון · הסיפור שלנו" />
          </CardShell>
        ),
        {
          width: OG_WIDTH,
          height: OG_HEIGHT,
          fonts,
          headers: { "Cache-Control": CACHE_CONTROL },
        }
      );
      return image;
    }
  }

  // Mode 3: Default Heritage Hero Card
  const stats = computeOgStats(graph);
  const statsLabel = `${stats.personCount} בני משפחה · ${stats.generationCount} דורות`;

  return new ImageResponse(
    (
      <CardShell>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
            gap: 22,
          }}
        >
          {treeDataUrl ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 196,
                height: 196,
                borderRadius: 999,
                border: "5px solid #F59E0B",
                background: "#FFFFFF",
                boxShadow: "0 14px 36px rgba(79, 70, 229, 0.14)",
              }}
            >
              <img
                src={treeDataUrl}
                width={156}
                height={156}
                style={{ objectFit: "contain" }}
              />
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              fontSize: 60,
              fontWeight: 700,
              color: "#4F46E5",
              lineHeight: 1.15,
            }}
          >
            {toVisualRtl("משפחת אילון · הסיפור שלנו")}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#EEF2FF",
              border: "3px solid #F59E0B",
              borderRadius: 999,
              padding: "10px 34px",
              fontSize: 32,
              fontWeight: 700,
              color: "#4F46E5",
            }}
          >
            {toVisualRtl(statsLabel)}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 24,
              fontWeight: 400,
              color: "#4338CA",
            }}
          >
            {toVisualRtl("עץ משפחה דיגיטלי · מרוקו · פולין · בלארוס · ארה״ב · ישראל")}
          </div>
        </div>
      </CardShell>
    ),
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      fonts,
      headers: { "Cache-Control": CACHE_CONTROL },
    }
  );
}
