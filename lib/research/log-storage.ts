import { z } from "zod";

export const RESEARCH_LOG_STORAGE_KEY = "eilon_research_log_v1";

export const researchLogStatusSchema = z.enum(["open", "investigating", "verified"]);
export type ResearchLogStatus = z.infer<typeof researchLogStatusSchema>;

export const researchLogItemSchema = z.object({
  id: z.string().min(1),
  personId: z.string().optional(),
  title: z.string().min(1),
  hypothesis: z.string().default(""),
  sourcesChecked: z.array(z.string()).default([]),
  sourceUrl: z.string().optional(),
  status: researchLogStatusSchema.default("open"),
  updatedAt: z.string().min(1),
});

export type ResearchLogItem = z.infer<typeof researchLogItemSchema>;

export const researchLogExportSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  items: z.array(researchLogItemSchema),
});

/**
 * Storage adapter interface so the Research Log can later be backed by
 * Google Sheets or a server API without rewriting UI components.
 */
export interface ResearchLogStorage {
  load(): ResearchLogItem[];
  save(items: ResearchLogItem[]): void;
  exportJson(items: ResearchLogItem[]): string;
  parseImportJson(rawJson: string): ResearchLogItem[];
}

export class LocalStorageResearchLogAdapter implements ResearchLogStorage {
  private readonly storageKey: string;

  constructor(storageKey = RESEARCH_LOG_STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  load(): ResearchLogItem[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      const result = z.array(researchLogItemSchema).safeParse(parsed);
      return result.success ? result.data : [];
    } catch {
      return [];
    }
  }

  save(items: ResearchLogItem[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(items));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }

  exportJson(items: ResearchLogItem[]): string {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        items,
      },
      null,
      2
    );
  }

  parseImportJson(rawJson: string): ResearchLogItem[] {
    const parsed = JSON.parse(rawJson);
    const wrapped = researchLogExportSchema.safeParse(parsed);
    if (wrapped.success) return wrapped.data.items;

    const bareArray = z.array(researchLogItemSchema).safeParse(parsed);
    if (bareArray.success) return bareArray.data;

    throw new Error("Invalid research log JSON format");
  }
}

export const defaultResearchLogStorage = new LocalStorageResearchLogAdapter();
