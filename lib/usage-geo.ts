import { sanitizeGeoField, type UsageGeo } from "./usage";

const GEO_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const GEO_LOOKUP_TIMEOUT_MS = 900;
const geoCache = new Map<string, { geo: UsageGeo; expiresAt: number }>();

function isPublicIp(ip: string): boolean {
  if (!ip || ip === "unknown") return false;
  if (ip === "127.0.0.1" || ip === "::1") return false;
  if (ip.startsWith("10.") || ip.startsWith("192.168.")) return false;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return false;
  if (/^(fc|fd|fe80):/i.test(ip)) return false;
  return true;
}

export function extractGeoFromHeaders(headers: Headers): UsageGeo {
  const country = sanitizeGeoField(
    headers.get("x-vercel-ip-country") ||
      headers.get("cf-ipcountry") ||
      headers.get("cloudfront-viewer-country") ||
      headers.get("x-country-code"),
    40,
  );
  const city = sanitizeGeoField(
    headers.get("x-vercel-ip-city") ||
      headers.get("cf-ipcity") ||
      headers.get("cloudfront-viewer-city"),
    80,
  );
  return {
    ...(country ? { country } : {}),
    ...(city ? { city } : {}),
  };
}

export async function resolveRequestGeo(request: Request, clientIp: string): Promise<UsageGeo> {
  const fromHeaders = extractGeoFromHeaders(request.headers);
  if (fromHeaders.country && fromHeaders.city) {
    return fromHeaders;
  }
  if (!isPublicIp(clientIp)) {
    return fromHeaders;
  }

  const now = Date.now();
  const cached = geoCache.get(clientIp);
  if (cached && cached.expiresAt > now) {
    return {
      country: fromHeaders.country ?? cached.geo.country,
      city: fromHeaders.city ?? cached.geo.city,
    };
  }

  try {
    const response = await fetch(
      `https://ipwho.is/${encodeURIComponent(clientIp)}?fields=success,country_code,country,city`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(GEO_LOOKUP_TIMEOUT_MS),
      },
    );
    if (!response.ok) return fromHeaders;
    const data = (await response.json()) as {
      success?: boolean;
      country_code?: string;
      country?: string;
      city?: string;
    };
    if (data.success === false) return fromHeaders;

    const lookedUp: UsageGeo = {
      country: sanitizeGeoField(data.country_code || data.country, 40),
      city: sanitizeGeoField(data.city, 80),
    };

    if (geoCache.size > 2000) {
      geoCache.forEach((value, key) => {
        if (value.expiresAt <= now) geoCache.delete(key);
      });
    }
    geoCache.set(clientIp, { geo: lookedUp, expiresAt: now + GEO_CACHE_TTL_MS });

    return {
      country: fromHeaders.country ?? lookedUp.country,
      city: fromHeaders.city ?? lookedUp.city,
    };
  } catch {
    return fromHeaders;
  }
}
