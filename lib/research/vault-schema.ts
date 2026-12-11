import { z } from "zod";

const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD date");

export const assumptionStatusSchema = z.enum([
  "open",
  "investigating",
  "confirmed",
  "refuted",
  "parked",
]);
export type AssumptionStatus = z.infer<typeof assumptionStatusSchema>;

/** Aligned with personStoryCertaintyGradeSchema ("ok" | "prob" | "lead" | "nf"). */
export const researchConfidenceSchema = z.enum(["ok", "prob", "lead", "nf"]);
export type ResearchConfidence = z.infer<typeof researchConfidenceSchema>;

export const researchAssumptionSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  statement: z.string().trim().min(1),
  status: assumptionStatusSchema,
  confidence: researchConfidenceSchema,
  personIds: z.array(z.string().trim().min(1)).default([]),
  storySlugs: z.array(z.string().trim().min(1)).default([]),
  evidenceFor: z.array(z.string().trim().min(1)).default([]),
  evidenceAgainst: z.array(z.string().trim().min(1)).default([]),
  sourceIds: z.array(z.string().trim().min(1)).default([]),
  nextSteps: z.array(z.string().trim().min(1)).default([]),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
  resolutionNote: z.string().trim().min(1).optional(),
});
export type ResearchAssumption = z.infer<typeof researchAssumptionSchema>;

export const researchSourceKindSchema = z.enum([
  "certificate",
  "census",
  "photo",
  "letter",
  "archive_record",
  "oral_history",
  "book",
  "web",
  "other",
]);
export type ResearchSourceKind = z.infer<typeof researchSourceKindSchema>;

export const researchSourceSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  kind: researchSourceKindSchema,
  archive: z.string().trim().min(1).optional(),
  date: z.string().trim().min(1).optional(),
  url: z.string().url().optional(),
  /** Relative path inside research/files/ (never inside public/). */
  filePath: z.string().trim().min(1).optional(),
  personIds: z.array(z.string().trim().min(1)).default([]),
  storySlugs: z.array(z.string().trim().min(1)).default([]),
  notes: z.string().trim().min(1).optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
});
export type ResearchSource = z.infer<typeof researchSourceSchema>;

export const researchChangeTypeSchema = z.enum([
  "tree_update",
  "story_update",
  "assumption_resolved",
  "source_added",
  "correction",
]);
export type ResearchChangeType = z.infer<typeof researchChangeTypeSchema>;

export const researchChangelogEntrySchema = z.object({
  id: z.string().trim().min(1),
  date: isoDateSchema,
  type: researchChangeTypeSchema,
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  personIds: z.array(z.string().trim().min(1)).default([]),
  storySlugs: z.array(z.string().trim().min(1)).default([]),
  assumptionIds: z.array(z.string().trim().min(1)).default([]),
  sourceIds: z.array(z.string().trim().min(1)).default([]),
  affectedFiles: z.array(z.string().trim().min(1)).default([]),
  commitRef: z.string().trim().min(1).optional(),
});
export type ResearchChangelogEntry = z.infer<typeof researchChangelogEntrySchema>;

export const researchDossierStatusSchema = z.enum(["active", "paused", "completed"]);
export type ResearchDossierStatus = z.infer<typeof researchDossierStatusSchema>;

export const researchDossierSchema = z.object({
  slug: z.string().trim().min(1),
  title: z.string().trim().min(1),
  status: researchDossierStatusSchema.default("active"),
  personIds: z.array(z.string().trim().min(1)).default([]),
  storySlugs: z.array(z.string().trim().min(1)).default([]),
  tags: z.array(z.string().trim().min(1)).default([]),
  updatedAt: isoDateSchema,
  summary: z.string().trim().min(1).optional(),
  content: z.string(),
});
export type ResearchDossier = z.infer<typeof researchDossierSchema>;

export const researchVaultSchema = z.object({
  assumptions: z.array(researchAssumptionSchema),
  sources: z.array(researchSourceSchema),
  changelog: z.array(researchChangelogEntrySchema),
  dossiers: z.array(researchDossierSchema),
});
export type ResearchVault = z.infer<typeof researchVaultSchema>;

export function countOpenAssumptions(assumptions: readonly ResearchAssumption[]): number {
  return assumptions.filter(
    (item) => item.status === "open" || item.status === "investigating",
  ).length;
}
