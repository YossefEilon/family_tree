import type { Metadata } from "next";
import { BRAND } from "./brand";
import {
  computeOgStats,
  findOgPerson,
  findOgStory,
  formatPersonYearsHe,
  getAppBaseUrl,
  getOgGraph,
} from "./og-data";
import {
  PERSON_STORIES_CATALOG,
  getPersonStoryBySlug,
  getPersonStoryCatalogBySlug,
} from "./person-stories";
import { findRelationship } from "./relationship";

export type PageSearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export async function buildTreeMetadata(
  searchParams: PageSearchParams,
  options?: { defaultTitle?: string }
): Promise<Metadata> {
  const params = await searchParams;
  const fromId = firstParam(params.from)?.trim();
  const toId = firstParam(params.to)?.trim();
  const personId = firstParam(params.person)?.trim();
  const baseUrl = getAppBaseUrl();
  const graph = await getOgGraph();

  if (fromId && toId) {
    const fromFound = findOgPerson(graph, fromId);
    const toFound = findOgPerson(graph, toId);
    if (fromFound && toFound) {
      const result = findRelationship(graph, fromFound.person.id, toFound.person.id, "he");
      if (result) {
        const title = `${fromFound.person.name} ↔ ${toFound.person.name} — בדיקת קשר משפחתי`;
        const stepsLabel =
          result.connected && !result.samePerson
            ? result.steps.length === 1
              ? "צעד אחד"
              : `${result.steps.length} צעדים`
            : "";
        const description =
          [result.summary, stepsLabel].filter(Boolean).join(" · ") ||
          `בדיקת קשר משפחתי ב${BRAND.he.treeTitle}`;
        const imageUrl = `${baseUrl}/api/og?from=${encodeURIComponent(fromFound.person.id)}&to=${encodeURIComponent(toFound.person.id)}`;
        const pageUrl = `${baseUrl}/?modal=relation&from=${encodeURIComponent(fromFound.person.id)}&to=${encodeURIComponent(toFound.person.id)}`;

        return {
          title,
          description,
          openGraph: {
            title,
            description,
            url: pageUrl,
            siteName: BRAND.he.siteName,
            locale: "he_IL",
            type: "website",
            images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
          },
          twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [imageUrl],
          },
        };
      }
    }
  }

  if (personId) {
    const found = findOgPerson(graph, personId);
    if (found) {
      const { person, generation } = found;
      const years = formatPersonYearsHe(person);
      const birthplace = person.birthCountry?.trim() ? `ארץ לידה: ${person.birthCountry.trim()}` : "";
      const title = `${person.name} — ${BRAND.he.siteName}`;
      const description =
        [years, birthplace, `דור ${generation} ב${BRAND.he.treeTitle}`].filter(Boolean).join(" · ") ||
        `פרופיל אישי ב${BRAND.he.treeTitle}`;
      const imageUrl = `${baseUrl}/api/og?person=${encodeURIComponent(person.id)}`;
      const pageUrl = `${baseUrl}/?person=${encodeURIComponent(person.id)}`;

      return {
        title,
        description,
        openGraph: {
          title,
          description,
          url: pageUrl,
          siteName: BRAND.he.siteName,
          locale: "he_IL",
          type: "profile",
          images: [{ url: imageUrl, width: 1200, height: 630, alt: person.name }],
        },
        twitter: {
          card: "summary_large_image",
          title,
          description,
          images: [imageUrl],
        },
      };
    }
  }

  const stats = computeOgStats(graph);
  const title = options?.defaultTitle ?? BRAND.he.tagline;
  const description = `עץ משפחה דיגיטלי · ${stats.personCount} בני משפחה · ${stats.generationCount} דורות`;
  const imageUrl = `${baseUrl}/api/og`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: baseUrl,
      siteName: BRAND.he.siteName,
      locale: "he_IL",
      type: "website",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export async function buildStoriesMetadata(searchParams: PageSearchParams): Promise<Metadata> {
  const params = await searchParams;
  const storyParam = firstParam(params.story)?.trim();
  const baseUrl = getAppBaseUrl();
  const resolved = storyParam ? findOgStory(storyParam) : null;

  if (resolved) {
    const { entry } = resolved;
    const title = `${entry.title.he} — ${BRAND.he.chroniclesTitle}`;
    const description = `${entry.eyebrow.he} · ${entry.subtitle.he}`;
    const queryId = storyParam || "elbaz";
    const imageUrl = `${baseUrl}/api/og?story=${encodeURIComponent(queryId)}`;
    const pageUrl = `${baseUrl}/stories?story=${encodeURIComponent(queryId)}`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: pageUrl,
        siteName: BRAND.he.siteName,
        locale: "he_IL",
        type: "article",
        images: [{ url: imageUrl, width: 1200, height: 630, alt: entry.title.he }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [imageUrl],
      },
    };
  }

  const title = BRAND.he.chroniclesTitle;
  const description = "סיפורי שושלות אלבז-אמזלג, פודלובסקי ואייזנשטט";
  const imageUrl = `${baseUrl}/api/og?story=elbaz`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${baseUrl}/stories`,
      siteName: BRAND.he.siteName,
      locale: "he_IL",
      type: "article",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export function buildPersonStoryMetadata(slug: string): Metadata {
  const baseUrl = getAppBaseUrl();
  const catalog = getPersonStoryCatalogBySlug(slug);
  const story = getPersonStoryBySlug(slug, "he");

  if (!catalog || !story) {
    return {
      title: `סיפור חיים — ${BRAND.he.siteName}`,
      description: `ביוגרפיה אישית מתוך ${BRAND.he.chroniclesTitle}`,
    };
  }

  const title = `${story.hero.name} — סיפור חיים · ${BRAND.he.shortName}`;
  const description = `${story.hero.dates} · ${story.hero.role}`;
  const imageUrl = story.hero.imageSrc.startsWith("http")
    ? story.hero.imageSrc
    : `${baseUrl}${story.hero.imageSrc}`;
  const pageUrl = `${baseUrl}/stories/people/${encodeURIComponent(slug)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: BRAND.he.siteName,
      locale: "he_IL",
      type: "article",
      images: [{ url: imageUrl, alt: story.hero.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export function buildPersonStoriesIndexMetadata(): Metadata {
  const baseUrl = getAppBaseUrl();
  const count = PERSON_STORIES_CATALOG.length;
  const title = `${BRAND.he.personalStoriesTitle} — ${BRAND.he.siteName}`;
  const description = `ספריית ביוגרפיות אישיות מתועדות בענפי המשפחה (${count} ${count === 1 ? "ביוגרפיה" : "ביוגרפיות"})`;
  const firstCover = PERSON_STORIES_CATALOG[0]?.coverSrc;
  const imageUrl = firstCover
    ? firstCover.startsWith("http")
      ? firstCover
      : `${baseUrl}${firstCover}`
    : `${baseUrl}/api/og?story=elbaz`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${baseUrl}/stories/people`,
      siteName: BRAND.he.siteName,
      locale: "he_IL",
      type: "website",
      images: [{ url: imageUrl, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
