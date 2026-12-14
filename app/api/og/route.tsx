import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { toVisualRtl, toVisualRtlLines } from "@/lib/bidi";
import { BRAND } from "@/lib/brand";
import {
  computeOgStats,
  findOgPerson,
  findOgStory,
  formatPersonYearsHe,
  getOgGraph,
} from "@/lib/og-data";
import type { Person } from "@/lib/domain";
import { getCameoAvatarUrl, getRealPortraitCandidates } from "@/lib/portraits";
import { findRelationship } from "@/lib/relationship";

export const runtime = "nodejs";

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const CACHE_CONTROL = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

let cachedRegularFont: Buffer | null = null;
let cachedBoldFont: Buffer | null = null;
let cachedBgDataUrl: string | null | undefined;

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

function getCardBgDataUrl(): string | null {
  if (cachedBgDataUrl !== undefined) return cachedBgDataUrl;
  const bgPath = resolvePublicFile("/images/og/og-card-bg.jpg");
  if (!bgPath) {
    cachedBgDataUrl = null;
    return null;
  }
  try {
    const buf = fs.readFileSync(bgPath);
    cachedBgDataUrl = `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    cachedBgDataUrl = null;
  }
  return cachedBgDataUrl;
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

async function loadOgPersonAvatar(
  person: Person,
  generation: number,
  size = 320
): Promise<string | null> {
  const realCandidates = getRealPortraitCandidates(person);
  const cameo =
    getCameoAvatarUrl(person.gender, generation, person.birthYear ?? person.birthDate) ??
    "/assets/ui/avatar-ancestor-male.webp";

  for (const candidate of [...realCandidates, cameo]) {
    const dataUrl = await loadCandidateImageDataUrl(candidate, size);
    if (dataUrl) return dataUrl;
  }
  return null;
}

function CardShell({
  bgDataUrl,
  children,
}: {
  bgDataUrl: string | null;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        display: "flex",
        position: "relative",
        backgroundColor: "#F5F3FF",
        fontFamily: "Heebo",
        overflow: "hidden",
      }}
    >
      {bgDataUrl ? (
        <img
          src={bgDataUrl}
          width={OG_WIDTH}
          height={OG_HEIGHT}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : null}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 86px",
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
  const fromId = searchParams.get("from")?.trim() || null;
  const toId = searchParams.get("to")?.trim() || null;
  const personId = searchParams.get("person")?.trim() || null;
  const storyParam = searchParams.get("story")?.trim() || null;

  const { regular, bold } = getFonts();
  const bgDataUrl = getCardBgDataUrl();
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

      const storyTitleLines = toVisualRtlLines(story.entry.title.he, 24, 2);

      const image = new ImageResponse(
        (
          <CardShell bgDataUrl={bgDataUrl}>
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
                  gap: 16,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    background: "#EEF2FF",
                    border: "1.5px solid #A5B4FC",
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
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 4,
                  }}
                >
                  {storyTitleLines.map((line, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        fontSize: 50,
                        fontWeight: 700,
                        color: "#1E1B4B",
                        lineHeight: 1.15,
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 27,
                    fontWeight: 400,
                    color: "#4338CA",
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
                  width: 310,
                  height: 310,
                  flexShrink: 0,
                }}
              >
                {coverDataUrl ? (
                  <img
                    src={coverDataUrl}
                    width={310}
                    height={310}
                    style={{
                      borderRadius: 24,
                      border: "5px solid #D97706",
                      objectFit: "cover",
                    }}
                  />
                ) : null}
                {stampDataUrl ? (
                  <img
                    src={stampDataUrl}
                    width={96}
                    height={96}
                    style={{
                      position: "absolute",
                      bottom: -14,
                      left: -14,
                      borderRadius: 999,
                      border: "3px solid #D97706",
                      background: "#F5F3FF",
                      objectFit: "contain",
                    }}
                  />
                ) : null}
              </div>
            </div>

            <BrandFooter treeDataUrl={treeDataUrl} label={BRAND.he.chroniclesTitle} />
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

  // Mode 2: ?from=<id1>&to=<id2> (Relationship Finder)
  if (fromId && toId) {
    const fromFound = findOgPerson(graph, fromId);
    const toFound = findOgPerson(graph, toId);
    const result =
      fromFound && toFound
        ? findRelationship(graph, fromFound.person.id, toFound.person.id, "he")
        : null;
    if (fromFound && toFound && result) {
      const [fromAvatar, toAvatar] = await Promise.all([
        loadOgPersonAvatar(fromFound.person, fromFound.generation, 220),
        loadOgPersonAvatar(toFound.person, toFound.generation, 220),
      ]);

      const summaryLines = toVisualRtlLines(result.summary, 32, 3);
      const relationTypeLabel = !result.connected
        ? "קשר לא מתועד"
        : result.isBloodRelation
          ? "קרבת דם"
          : "קרבת נישואין";
      const stepsLabel =
        result.connected && !result.samePerson
          ? result.steps.length === 1
            ? "צעד אחד"
            : `${result.steps.length} צעדים`
          : "";

      return new ImageResponse(
        (
          <CardShell bgDataUrl={bgDataUrl}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                flex: 1,
                gap: 24,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 28,
                }}
              >
                {[
                  { person: toFound.person, avatar: toAvatar },
                  null,
                  { person: fromFound.person, avatar: fromAvatar },
                ].map((item, idx) =>
                  item === null ? (
                    <div
                      key="link-badge"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 68,
                        height: 68,
                        borderRadius: 999,
                        background: "#EEF2FF",
                        border: "3px solid #F59E0B",
                        fontSize: 32,
                        fontWeight: 700,
                        color: "#4F46E5",
                      }}
                    >
                      ↔
                    </div>
                  ) : (
                    <div
                      key={item.person.id + idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 184,
                        height: 184,
                        borderRadius: 999,
                        border: "5px solid #D97706",
                        background: "#EEF2FF",
                        boxShadow: "0 14px 34px rgba(79, 70, 229, 0.16)",
                        overflow: "hidden",
                      }}
                    >
                      {item.avatar ? (
                        <img
                          src={item.avatar}
                          width={174}
                          height={174}
                          style={{ borderRadius: 999, objectFit: "cover" }}
                        />
                      ) : (
                        <div
                          style={{
                            display: "flex",
                            fontSize: 54,
                            fontWeight: 700,
                            color: "#4F46E5",
                          }}
                        >
                          {toVisualRtl(item.person.name.slice(0, 1) || "א")}
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                {stepsLabel ? (
                  <div
                    style={{
                      display: "flex",
                      background: "#FEF3C7",
                      border: "1.5px solid #F59E0B",
                      borderRadius: 999,
                      padding: "6px 20px",
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#92400E",
                    }}
                  >
                    {toVisualRtl(stepsLabel)}
                  </div>
                ) : null}
                <div
                  style={{
                    display: "flex",
                    background: "#EEF2FF",
                    border: "1.5px solid #A5B4FC",
                    borderRadius: 999,
                    padding: "6px 22px",
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#4F46E5",
                  }}
                >
                  {toVisualRtl(relationTypeLabel)}
                </div>
                <div
                  style={{
                    display: "flex",
                    background: "#4F46E5",
                    borderRadius: 999,
                    padding: "6px 22px",
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#FFFFFF",
                  }}
                >
                  {toVisualRtl(truncateText(result.relationLabel, 28))}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {summaryLines.map((line, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      fontSize: 38,
                      fontWeight: 700,
                      color: "#1E1B4B",
                      lineHeight: 1.2,
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>

            <BrandFooter treeDataUrl={treeDataUrl} label={`${BRAND.he.shortName} · בדיקת קשר משפחתי`} />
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
  }

  // Mode 3: ?person=<id>
  if (personId) {
    const found = findOgPerson(graph, personId);
    if (found) {
      const { person, generation } = found;
      const avatarDataUrl = await loadOgPersonAvatar(person, generation, 320);

      const yearsText = formatPersonYearsHe(person);
      const birthplaceText = person.birthCountry?.trim() || "";
      const roleText = person.role?.trim() || "";
      const titleLines = toVisualRtlLines(person.name, 22, 2);
      const subtitleText = [yearsText, birthplaceText ? truncateText(birthplaceText, 28) : ""]
        .filter(Boolean)
        .join("  •  ");

      const image = new ImageResponse(
        (
          <CardShell bgDataUrl={bgDataUrl}>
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
              {/* Left Side: Circular Medallion Portrait */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 300,
                  height: 300,
                  borderRadius: 999,
                  border: "6px solid #D97706",
                  background: "#EEF2FF",
                  boxShadow: "0 18px 42px rgba(79, 70, 229, 0.18)",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                {avatarDataUrl ? (
                  <img
                    src={avatarDataUrl}
                    width={288}
                    height={288}
                    style={{ borderRadius: 999, objectFit: "cover" }}
                  />
                ) : (
                  <div
                    style={{
                      display: "flex",
                      fontSize: 72,
                      fontWeight: 700,
                      color: "#4F46E5",
                    }}
                  >
                    {toVisualRtl(person.name.slice(0, 1) || "א")}
                  </div>
                )}
              </div>

              {/* Right Side: RTL Typography Block */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  flex: 1,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 18,
                  }}
                >
                  {roleText ? (
                    <div
                      style={{
                        display: "flex",
                        background: "#FEF3C7",
                        border: "1.5px solid #F59E0B",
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
                      background: "#EEF2FF",
                      border: "1.5px solid #A5B4FC",
                      borderRadius: 999,
                      padding: "8px 22px",
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#4F46E5",
                    }}
                  >
                    {toVisualRtl(`דור ${generation} בעץ המשפחה`)}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 4,
                    marginBottom: 16,
                  }}
                >
                  {titleLines.map((line, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        fontSize: 60,
                        fontWeight: 700,
                        color: "#1E1B4B",
                        lineHeight: 1.12,
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>

                {subtitleText ? (
                  <div
                    style={{
                      display: "flex",
                      fontSize: 29,
                      fontWeight: 400,
                      color: "#4338CA",
                      marginBottom: 24,
                    }}
                  >
                    {toVisualRtl(subtitleText)}
                  </div>
                ) : null}

                <div
                  style={{
                    width: 180,
                    height: 3,
                    backgroundColor: "#F59E0B",
                    borderRadius: 2,
                  }}
                />
              </div>
            </div>

            <BrandFooter treeDataUrl={treeDataUrl} label={BRAND.he.tagline} />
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
      <CardShell bgDataUrl={bgDataUrl}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
            gap: 20,
          }}
        >
          {treeDataUrl ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 184,
                height: 184,
                borderRadius: 999,
                border: "5px solid #D97706",
                background: "#FFFFFF",
                boxShadow: "0 14px 36px rgba(79, 70, 229, 0.14)",
              }}
            >
              <img
                src={treeDataUrl}
                width={148}
                height={148}
                style={{ objectFit: "contain" }}
              />
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              fontSize: 58,
              fontWeight: 700,
              color: "#1E1B4B",
              lineHeight: 1.15,
            }}
          >
            {toVisualRtl(BRAND.he.tagline)}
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
