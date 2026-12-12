import type { Metadata } from "next";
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

export type PageSearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export async function buildTreeMetadata(searchParams: PageSearchParams): Promise<Metadata> {
  const params = await searchParams;
  const personId = firstParam(params.person)?.trim();
  const baseUrl = getAppBaseUrl();
  const graph = await getOgGraph();

  if (personId) {
    const found = findOgPerson(graph, personId);
    if (found) {
      const { person, generation } = found;
      const years = formatPersonYearsHe(person);
      const birthplace = person.birthCountry?.trim() ? `ארץ לידה: ${person.birthCountry.trim()}` : "";
      const title = `${person.name} — עץ משפחה אילון`;
      const description =
        [years, birthplace, `דור ${generation} במשפחת אילון`].filter(Boolean).join(" · ") ||
        "פרופיל אישי בעץ משפחת אילון";
      const imageUrl = `${baseUrl}/api/og?person=${encodeURIComponent(person.id)}`;
      const pageUrl = `${baseUrl}/?person=${encodeURIComponent(person.id)}`;

      return {
        title,
        description,
        openGraph: {
          title,
          description,
          url: pageUrl,
          siteName: "משפחת אילון",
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
  const title = "משפחת אילון · הסיפור שלנו";
  const description = `עץ משפחה דיגיטלי · ${stats.personCount} בני משפחה · ${stats.generationCount} דורות`;
  const imageUrl = `${baseUrl}/api/og`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: baseUrl,
      siteName: "משפחת אילון",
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
    const title = `${entry.title.he} — כרוניקות משפחת אילון`;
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
        siteName: "משפחת אילון",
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

  const title = "כרוניקות משפחת אילון";
  const description = "סיפורי שושלות אלבז-אמזלג, פודלובסקי ואייזנשטט";
  const imageUrl = `${baseUrl}/api/og?story=elbaz`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${baseUrl}/stories`,
      siteName: "משפחת אילון",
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
      title: "סיפור חיים — משפחת אילון",
      description: "ביוגרפיה אישית מתוך כרוניקות משפחת אילון",
    };
  }

  const title = `${story.hero.name} — סיפור חיים · משפחת אילון`;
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
      siteName: "משפחת אילון",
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
  const title = "סיפורי חיים אישיים — משפחת אילון";
  const description = `ספריית ביוגרפיות אישיות מתועדות במשפחת אילון (${count} ${count === 1 ? "ביוגרפיה" : "ביוגרפיות"})`;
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
      siteName: "משפחת אילון",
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
