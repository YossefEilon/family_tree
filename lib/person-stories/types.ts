import { z } from "zod";
import type { Locale } from "../i18n";
import type { StoryId } from "../stories-catalog";

export const personStoryCertaintyGradeSchema = z.enum(["ok", "prob", "lead", "nf"]);
export type PersonStoryCertaintyGrade = z.infer<typeof personStoryCertaintyGradeSchema>;

export const personStoryThemeSchema = z.enum(["warm", "cobalt", "slate", "emerald"]);
export type PersonStoryTheme = z.infer<typeof personStoryThemeSchema>;

export const personStoryNarrativeBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("paragraph"),
    text: z.string().min(1),
    unverifiedPrefix: z.string().min(1).optional(),
    unverifiedTooltip: z.string().min(1).optional(),
    unverifiedSegment: z.string().min(1).optional(),
    afterUnverified: z.string().min(1).optional(),
  }),
  z.object({
    type: z.literal("quote"),
    text: z.string().min(1),
    attribution: z.string().min(1),
    unverifiedNote: z.string().min(1).optional(),
  }),
  z.object({
    type: z.literal("photo"),
    src: z.string().min(1),
    alt: z.string().min(1),
    caption: z.string().min(1),
  }),
]);

export type PersonStoryNarrativeBlock = z.infer<typeof personStoryNarrativeBlockSchema>;

export const personStoryFactSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  note: z.string().min(1).optional(),
});

export type PersonStoryFact = z.infer<typeof personStoryFactSchema>;

export const personStoryTimelineEventSchema = z.object({
  year: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().min(1),
});

export type PersonStoryTimelineEvent = z.infer<typeof personStoryTimelineEventSchema>;

export const personStoryFamilyMemberSchema = z.object({
  name: z.string().min(1),
  dates: z.string().min(1).optional(),
  note: z.string().min(1),
  personId: z.string().min(1).optional(),
});

export type PersonStoryFamilyMember = z.infer<typeof personStoryFamilyMemberSchema>;

export const personStoryFindingLegendSchema = z.object({
  grade: personStoryCertaintyGradeSchema,
  label: z.string().min(1),
  description: z.string().min(1),
});

export const personStoryFindingRowSchema = z.object({
  topic: z.string().min(1),
  detail: z.string().min(1),
  grade: personStoryCertaintyGradeSchema,
  gradeLabel: z.string().min(1),
  source: z.string().min(1),
});

export type PersonStoryFindingRow = z.infer<typeof personStoryFindingRowSchema>;

export const personStoryDeepDiveSchema = z.object({
  id: z.string().min(1),
  heading: z.string().min(1),
  intro: z.string().min(1).optional(),
  bullets: z
    .array(
      z.object({
        bold: z.string().min(1),
        text: z.string().min(1),
      })
    )
    .optional(),
  quotes: z
    .array(
      z.object({
        text: z.string().min(1),
        attribution: z.string().min(1),
        unverifiedBadge: z.string().min(1).optional(),
        afterBadgeNote: z.string().min(1).optional(),
      })
    )
    .optional(),
  closingParagraphs: z.array(z.string().min(1)).optional(),
});

export type PersonStoryDeepDive = z.infer<typeof personStoryDeepDiveSchema>;

export const personStoryOpenQuestionSchema = z.object({
  title: z.string().min(1),
  detail: z.string().min(1),
});

export const personStorySourceItemSchema = z.object({
  title: z.string().min(1),
  url: z.string().url().optional(),
  note: z.string().min(1),
  extraLinks: z
    .array(
      z.object({
        label: z.string().min(1),
        url: z.string().url(),
        note: z.string().min(1).optional(),
      })
    )
    .optional(),
});

export type PersonStorySourceItem = z.infer<typeof personStorySourceItemSchema>;

export const personStoryArchivalCategorySchema = z.enum([
  "official_record",
  "press",
  "tombstone",
  "historical_photo",
]);
export type PersonStoryArchivalCategory = z.infer<typeof personStoryArchivalCategorySchema>;

export const personStoryArchivalDocumentSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  date: z.string().min(1),
  archive: z.string().min(1),
  reference: z.string().min(1),
  category: personStoryArchivalCategorySchema,
  src: z.string().min(1),
  alt: z.string().min(1),
  caption: z.string().min(1),
  excerpt: z.string().min(1).optional(),
  translation: z.string().min(1).optional(),
  sourceUrl: z.string().url().optional(),
  certainty: personStoryCertaintyGradeSchema.optional(),
  certaintyLabel: z.string().min(1).optional(),
});
export type PersonStoryArchivalDocument = z.infer<typeof personStoryArchivalDocumentSchema>;

export const storyIdSchema = z.enum(["elbaz", "amzalag", "podlowski", "eissenstat"]);

export const personStoryDataSchema = z.object({
  slug: z.string().min(1),
  personId: z.string().min(1),
  theme: personStoryThemeSchema,
  relatedFamilyStoryId: storyIdSchema.optional(),
  hero: z.object({
    imageSrc: z.string().min(1),
    imageAlt: z.string().min(1),
    imageCaption: z.string().min(1),
    portraitSrc: z.string().min(1).optional(),
    portraitAlt: z.string().min(1).optional(),
    badge: z.string().min(1),
    name: z.string().min(1),
    dates: z.string().min(1),
    role: z.string().min(1),
    stats: z.array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
      })
    ),
  }),
  facts: z.array(personStoryFactSchema).min(1),
  narrative: z.object({
    heading: z.string().min(1),
    blocks: z.array(personStoryNarrativeBlockSchema).min(1),
    footnote: z.string().min(1).optional(),
  }),
  timeline: z.object({
    heading: z.string().min(1),
    events: z.array(personStoryTimelineEventSchema).min(1),
  }),
  family: z.object({
    heading: z.string().min(1),
    intro: z.string().min(1),
    members: z.array(personStoryFamilyMemberSchema).min(1),
    photo: z
      .object({
        src: z.string().min(1),
        alt: z.string().min(1),
        caption: z.string().min(1),
      })
      .optional(),
  }),
  findings: z.object({
    heading: z.string().min(1),
    intro: z.string().min(1),
    legend: z.array(personStoryFindingLegendSchema).min(1),
    rows: z.array(personStoryFindingRowSchema).min(1),
  }),
  deepDives: z.array(personStoryDeepDiveSchema),
  archivalDocuments: z
    .object({
      heading: z.string().min(1),
      intro: z.string().min(1),
      items: z.array(personStoryArchivalDocumentSchema).min(1),
    })
    .optional(),
  openQuestions: z.object({
    heading: z.string().min(1),
    items: z.array(personStoryOpenQuestionSchema).min(1),
    nextStepsHeading: z.string().min(1),
    nextSteps: z.array(z.string().min(1)).min(1),
  }),
  sources: z.object({
    heading: z.string().min(1),
    items: z.array(personStorySourceItemSchema).min(1),
  }),
  footerNote: z.string().min(1),
});

export type PersonStoryData = z.infer<typeof personStoryDataSchema>;

export interface PersonTombstonePhoto {
  src: string;
  alt: Record<Locale, string>;
  caption?: Record<Locale, string>;
}

export interface PersonStoryCatalogEntry {
  slug: string;
  personId: string;
  secondaryPersonIds?: string[];
  theme: PersonStoryTheme;
  coverSrc: string;
  coverAlt: Record<Locale, string>;
  tombstonePhoto?: PersonTombstonePhoto;
  eyebrow: Record<Locale, string>;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  metaChips: Record<Locale, string[]>;
  relatedFamilyStoryId?: StoryId;
}
