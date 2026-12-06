"use client";

import React from "react";
import type {
  StoriesData,
  StoryChapter,
  GeoStation,
  RosterPerson,
} from "@/lib/stories-data";
import { useLanguage } from "../../language-provider";
import { StoryModal } from "./story-modal";

export interface EditingChapterState {
  branch: "elbaz" | "amzalag";
  index: number;
  draft: StoryChapter;
}

export interface EditingStationState {
  index: number;
  draft: GeoStation;
}

export interface EditingPersonState {
  index: number;
  draft: RosterPerson;
}

interface ExportStoryModalProps {
  open: boolean;
  onClose: () => void;
  onCopyJson: () => void;
  onCopyLink: () => void;
}

export function ExportStoryModal({ open, onClose, onCopyJson, onCopyLink }: ExportStoryModalProps) {
  const { locale, t } = useLanguage();
  const isEn = locale === "en";

  return (
    <StoryModal
      open={open}
      onClose={onClose}
      badge={isEn ? "Family Tree Export" : "שילוב בעץ המשפחתי"}
      badgeClassName="story-modal-badge-slate"
      title={t.stories.embedTitle}
      closeLabel={t.stories.close}
    >
      <p className="story-modal-muted">{t.stories.embedDesc}</p>
      <div className="story-export-actions">
        <button type="button" className="wing-cta story-cta-dark story-cta-full" onClick={onCopyJson}>
          {t.stories.copyJson}
        </button>
        <button type="button" className="wing-cta story-cta-amber story-cta-full" onClick={onCopyLink}>
          {isEn ? "🔗 Copy direct link to this page" : "🔗 העתק קישור ישיר לעמוד זה"}
        </button>
      </div>
    </StoryModal>
  );
}

interface ManagePasswordModalProps {
  open: boolean;
  onClose: () => void;
  passwordInput: string;
  onChangePassword: (v: string) => void;
  passwordError: string;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function ManagePasswordModal({
  open,
  onClose,
  passwordInput,
  onChangePassword,
  passwordError,
  submitting,
  onSubmit,
}: ManagePasswordModalProps) {
  const { t } = useLanguage();

  return (
    <StoryModal
      open={open}
      onClose={onClose}
      title={t.stories.passwordTitle}
      subtitle={t.stories.passwordSubtitle}
      closeLabel={t.stories.close}
      maxWidth="440px"
    >
      <form onSubmit={onSubmit}>
        <div className="edit-form-field">
          <label htmlFor="stories-passcode">{t.passwordModal.label}</label>
          <input
            id="stories-passcode"
            type="password"
            autoFocus
            placeholder={t.stories.passwordPlaceholder}
            value={passwordInput}
            onChange={(e) => onChangePassword(e.target.value)}
          />
        </div>

        {passwordError && <p className="story-form-error">{passwordError}</p>}

        <div className="story-modal-form-actions">
          <button type="button" className="button ghost" onClick={onClose}>
            {t.stories.cancel}
          </button>
          <button type="submit" className="button primary" disabled={submitting || !passwordInput.trim()}>
            {submitting ? t.passwordModal.verifying : t.stories.passwordSubmit}
          </button>
        </div>
      </form>
    </StoryModal>
  );
}

interface EditChapterModalProps {
  state: EditingChapterState | null;
  onChange: (next: EditingChapterState | null) => void;
  onApply: (state: EditingChapterState) => void;
}

export function EditChapterModal({ state, onChange, onApply }: EditChapterModalProps) {
  const { t } = useLanguage();

  return (
    <StoryModal
      open={Boolean(state)}
      onClose={() => onChange(null)}
      title={t.stories.editChapterTitle}
      closeLabel={t.stories.close}
    >
      {state && (
        <>
          <div className="edit-form-field">
            <label>{t.stories.fieldEra}</label>
            <input
              type="text"
              value={state.draft.era}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, era: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldLoc}</label>
            <input
              type="text"
              value={state.draft.loc}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, loc: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldTitle}</label>
            <input
              type="text"
              value={state.draft.title}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, title: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldBody}</label>
            <textarea
              rows={6}
              value={state.draft.body.join("\n\n")}
              onChange={(e) =>
                onChange({
                  ...state,
                  draft: {
                    ...state.draft,
                    body: e.target.value
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  },
                })
              }
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldQuote}</label>
            <input
              type="text"
              value={state.draft.quote}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, quote: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldCite}</label>
            <input
              type="text"
              value={state.draft.cite}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, cite: e.target.value } })}
            />
          </div>

          <div className="story-modal-form-actions">
            <button type="button" className="button ghost" onClick={() => onChange(null)}>
              {t.stories.cancel}
            </button>
            <button type="button" className="button primary" onClick={() => onApply(state)}>
              {t.stories.applyEdit}
            </button>
          </div>
        </>
      )}
    </StoryModal>
  );
}

interface EditStationModalProps {
  state: EditingStationState | null;
  onChange: (next: EditingStationState | null) => void;
  onApply: (state: EditingStationState) => void;
}

export function EditStationModal({ state, onChange, onApply }: EditStationModalProps) {
  const { locale, t } = useLanguage();
  const isEn = locale === "en";

  return (
    <StoryModal
      open={Boolean(state)}
      onClose={() => onChange(null)}
      title={t.stories.editStationTitle}
      closeLabel={t.stories.close}
    >
      {state && (
        <>
          <div className="edit-form-field">
            <label>{t.stories.fieldStationName}</label>
            <input
              type="text"
              value={state.draft.name}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, name: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldRegion}</label>
            <input
              type="text"
              value={state.draft.region}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, region: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldBranch}</label>
            <input
              type="text"
              value={state.draft.branch}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, branch: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldDesc}</label>
            <textarea
              rows={5}
              value={state.draft.desc}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, desc: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>
              {isEn
                ? "Key figures (one per line or comma-separated)"
                : "דמויות בתחנה זו (מופרדות בפסיקים או שורות חדשות)"}
            </label>
            <textarea
              rows={3}
              value={state.draft.figures.join("\n")}
              onChange={(e) =>
                onChange({
                  ...state,
                  draft: {
                    ...state.draft,
                    figures: e.target.value
                      .split(/[\n,]+/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldMemorial}</label>
            <input
              type="text"
              value={state.draft.memorial}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, memorial: e.target.value } })}
            />
          </div>

          <div className="story-modal-form-actions">
            <button type="button" className="button ghost" onClick={() => onChange(null)}>
              {t.stories.cancel}
            </button>
            <button type="button" className="button primary" onClick={() => onApply(state)}>
              {t.stories.applyEdit}
            </button>
          </div>
        </>
      )}
    </StoryModal>
  );
}

interface EditPersonModalProps {
  state: EditingPersonState | null;
  onChange: (next: EditingPersonState | null) => void;
  onApply: (state: EditingPersonState) => void;
}

export function EditPersonModal({ state, onChange, onApply }: EditPersonModalProps) {
  const { t } = useLanguage();

  return (
    <StoryModal
      open={Boolean(state)}
      onClose={() => onChange(null)}
      title={t.stories.editPersonTitle}
      closeLabel={t.stories.close}
    >
      {state && (
        <>
          <div className="edit-form-field">
            <label>{t.stories.fieldName}</label>
            <input
              type="text"
              value={state.draft.name}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, name: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldBranch}</label>
            <select
              value={state.draft.branch}
              onChange={(e) => {
                const b = e.target.value as "elbaz" | "amzalag" | "eilon";
                const bLabel =
                  b === "elbaz"
                    ? t.stories.branchElbaz
                    : b === "amzalag"
                      ? t.stories.branchAmzalag
                      : t.stories.branchEilon;
                onChange({ ...state, draft: { ...state.draft, branch: b, branchLabel: bLabel } });
              }}
            >
              <option value="elbaz">{t.stories.branchElbaz}</option>
              <option value="amzalag">{t.stories.branchAmzalag}</option>
              <option value="eilon">{t.stories.branchEilon}</option>
            </select>
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldDates}</label>
            <input
              type="text"
              value={state.draft.dates}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, dates: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldBurial}</label>
            <input
              type="text"
              value={state.draft.burial}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, burial: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldBio}</label>
            <textarea
              rows={5}
              value={state.draft.bio}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, bio: e.target.value } })}
            />
          </div>

          <div className="edit-form-field">
            <label>{t.stories.fieldRel}</label>
            <input
              type="text"
              value={state.draft.rel}
              onChange={(e) => onChange({ ...state, draft: { ...state.draft, rel: e.target.value } })}
            />
          </div>

          <div className="story-modal-form-actions">
            <button type="button" className="button ghost" onClick={() => onChange(null)}>
              {t.stories.cancel}
            </button>
            <button type="button" className="button primary" onClick={() => onApply(state)}>
              {t.stories.applyEdit}
            </button>
          </div>
        </>
      )}
    </StoryModal>
  );
}

interface EditStatsModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  heroBadge: string;
  statsDraft: StoriesData["stats"];
  onChangeHero: (patch: Partial<Pick<StoriesData, "title" | "subtitle" | "heroBadge">>) => void;
  onChangeStats: (next: StoriesData["stats"]) => void;
  onApply: () => void;
}

export function EditStatsModal({
  open,
  onClose,
  title,
  subtitle,
  heroBadge,
  statsDraft,
  onChangeHero,
  onChangeStats,
  onApply,
}: EditStatsModalProps) {
  const { t } = useLanguage();

  return (
    <StoryModal open={open} onClose={onClose} title={t.stories.editStatsTitle} closeLabel={t.stories.close}>
      <div className="edit-form-field">
        <label>{t.stories.fieldHeroTitle}</label>
        <input type="text" value={title} onChange={(e) => onChangeHero({ title: e.target.value })} />
      </div>

      <div className="edit-form-field">
        <label>{t.stories.fieldHeroSubtitle}</label>
        <textarea rows={3} value={subtitle} onChange={(e) => onChangeHero({ subtitle: e.target.value })} />
      </div>

      <div className="edit-form-field">
        <label>{t.stories.fieldHeroBadge}</label>
        <input type="text" value={heroBadge} onChange={(e) => onChangeHero({ heroBadge: e.target.value })} />
      </div>

      <div className="story-stats-form-grid">
        <div className="edit-form-field">
          <label>{t.stories.fieldGenerations}</label>
          <input
            type="text"
            value={statsDraft.generations}
            onChange={(e) => onChangeStats({ ...statsDraft, generations: e.target.value })}
          />
        </div>
        <div className="edit-form-field">
          <label>{t.stories.fieldGenerationsDesc}</label>
          <input
            type="text"
            value={statsDraft.generationsDesc}
            onChange={(e) => onChangeStats({ ...statsDraft, generationsDesc: e.target.value })}
          />
        </div>
        <div className="edit-form-field">
          <label>{t.stories.fieldBranches}</label>
          <input
            type="text"
            value={statsDraft.branches}
            onChange={(e) => onChangeStats({ ...statsDraft, branches: e.target.value })}
          />
        </div>
        <div className="edit-form-field">
          <label>{t.stories.fieldBranchesDesc}</label>
          <input
            type="text"
            value={statsDraft.branchesDesc}
            onChange={(e) => onChangeStats({ ...statsDraft, branchesDesc: e.target.value })}
          />
        </div>
        <div className="edit-form-field">
          <label>{t.stories.fieldAliyah}</label>
          <input
            type="text"
            value={statsDraft.aliyahWaves}
            onChange={(e) => onChangeStats({ ...statsDraft, aliyahWaves: e.target.value })}
          />
        </div>
        <div className="edit-form-field">
          <label>{t.stories.fieldAliyahDesc}</label>
          <input
            type="text"
            value={statsDraft.aliyahWavesDesc}
            onChange={(e) => onChangeStats({ ...statsDraft, aliyahWavesDesc: e.target.value })}
          />
        </div>
        <div className="edit-form-field">
          <label>{t.stories.fieldFigures}</label>
          <input
            type="text"
            value={statsDraft.figuresCount}
            onChange={(e) => onChangeStats({ ...statsDraft, figuresCount: e.target.value })}
          />
        </div>
        <div className="edit-form-field">
          <label>{t.stories.fieldFiguresDesc}</label>
          <input
            type="text"
            value={statsDraft.figuresCountDesc}
            onChange={(e) => onChangeStats({ ...statsDraft, figuresCountDesc: e.target.value })}
          />
        </div>
      </div>

      <div className="story-modal-form-actions">
        <button type="button" className="button ghost" onClick={onClose}>
          {t.stories.cancel}
        </button>
        <button type="button" className="button primary" onClick={onApply}>
          {t.stories.applyEdit}
        </button>
      </div>
    </StoryModal>
  );
}
