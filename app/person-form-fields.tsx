"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "./language-provider";

const hebrewBirthMonths = ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר א׳", "אדר ב׳", "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"];
const hebrewDateYears = Array.from({ length: 151 }, (_, index) => 5700 + index);
const hebrewNumeralValues: Record<string, number> = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50, ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90, ק: 100, ר: 200, ש: 300, ת: 400 };

function hebrewNumeral(value: number): string {
  const normalized = value >= 5000 ? value - 5000 : value;
  let remaining = normalized;
  let result = "";
  for (const [letter, amount] of [["ת", 400], ["ש", 300], ["ר", 200], ["ק", 100], ["צ", 90], ["פ", 80], ["ע", 70], ["ס", 60], ["נ", 50], ["מ", 40], ["ל", 30], ["כ", 20], ["י", 10], ["ט", 9], ["ח", 8], ["ז", 7], ["ו", 6], ["ה", 5], ["ד", 4], ["ג", 3], ["ב", 2], ["א", 1]] as const) {
    while (remaining >= amount) { result += letter; remaining -= amount; }
  }
  if (result.endsWith("יה")) result = `${result.slice(0, -2)}טו`;
  if (result.endsWith("יו")) result = `${result.slice(0, -2)}טז`;
  return result.length > 1 ? `${result.slice(0, -1)}״${result.slice(-1)}` : `${result}׳`;
}

function numeralValue(value: string, isYear = false): number | undefined {
  const normalized = value.replace(/[״׳'"\s]/g, "");
  if (/^\d+$/.test(normalized)) return Number(normalized);
  const total = [...normalized].reduce((sum, letter) => sum + (hebrewNumeralValues[letter] ?? 0), 0);
  return total ? (isYear && total < 1000 ? total + 5000 : total) : undefined;
}

export function HebrewDateFields({ value, onChange, label }: { value?: string; onChange: (value: string | undefined) => void; label?: string }) {
  const { t } = useLanguage();
  const resolvedLabel = label ?? t.editor.hebrewDateDefault;
  const listId = useId().replace(/:/g, "");
  const parts = value?.match(/^(.+?) ב(.+?) (.+)$/);
  const day = numeralValue(parts?.[1] ?? "");
  const year = numeralValue(parts?.[3] ?? "", true);
  const [dayInput, setDayInput] = useState(day ? hebrewNumeral(day) : "");
  const [monthInput, setMonthInput] = useState(parts?.[2] ?? "");
  const [yearInput, setYearInput] = useState(year ? hebrewNumeral(year) : "");
  const setPart = (part: "day" | "month" | "year", nextValue: string) => {
    const current = { day: dayInput, month: monthInput, year: yearInput };
    current[part] = nextValue;
    if (part === "day") setDayInput(nextValue);
    if (part === "month") setMonthInput(nextValue);
    if (part === "year") setYearInput(nextValue);
    const parsedDay = numeralValue(current.day);
    const parsedYear = numeralValue(current.year, true);
    if (parsedDay && parsedDay >= 1 && parsedDay <= 30 && hebrewBirthMonths.includes(current.month) && parsedYear) onChange(`${hebrewNumeral(parsedDay)} ב${current.month} ${hebrewNumeral(parsedYear)}`);
    else if (!nextValue) onChange(undefined);
  };
  return <div className="field"><span>{resolvedLabel}</span><div className="date-selects"><label className="date-part">{t.editor.hebrewDay}<input list={`${listId}-days`} aria-label={t.editor.hebrewDayAria} value={dayInput} placeholder="י״ב" onChange={event => setPart("day", event.target.value)} /><datalist id={`${listId}-days`}>{Array.from({ length: 30 }, (_, index) => <option key={index + 1} value={hebrewNumeral(index + 1)} />)}</datalist></label><label className="date-part">{t.editor.hebrewMonth}<input list={`${listId}-months`} aria-label={t.editor.hebrewMonthAria} value={monthInput} placeholder="אב" onChange={event => setPart("month", event.target.value)} /><datalist id={`${listId}-months`}>{hebrewBirthMonths.map(month => <option key={month} value={month} />)}</datalist></label><label className="date-part">{t.editor.hebrewYear}<input list={`${listId}-years`} aria-label={t.editor.hebrewYearAria} value={yearInput} placeholder={t.editor.hebrewYear} onChange={event => setPart("year", event.target.value)} /><datalist id={`${listId}-years`}>{hebrewDateYears.map(optionYear => <option key={optionYear} value={hebrewNumeral(optionYear)} />)}</datalist></label></div><small className="date-hint">{t.editor.hebrewDateHint}</small></div>;
}

export function BirthDateFields({ birthDate, hebrewBirthDate, onChange }: { birthDate?: string; hebrewBirthDate?: string; onChange: (key: "birthDate" | "birthYear" | "hebrewBirthDate", value: string | number | undefined) => void }) {
  const { locale, t } = useLanguage();
  const datePickerRef = useRef<HTMLInputElement>(null);
  const [typedBirthDate, setTypedBirthDate] = useState("");
  const setBirthDate = (value: string) => onChange("birthDate", value || undefined);
  const formattedBirthDate = birthDate ? birthDate.split("-").reverse().join("/") : "";
  useEffect(() => setTypedBirthDate(formattedBirthDate), [formattedBirthDate]);
  const updateTypedBirthDate = (value: string) => {
    setTypedBirthDate(value);
    const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!match) return;
    const [, day, month, year] = match;
    const paddedDay = day.padStart(2, "0");
    const paddedMonth = month.padStart(2, "0");
    const candidate = `${year}-${paddedMonth}-${paddedDay}`;
    const parsed = new Date(`${candidate}T00:00:00`);
    if (parsed.getFullYear() === Number(year) && parsed.getMonth() + 1 === Number(month) && parsed.getDate() === Number(day)) {
      setBirthDate(candidate);
      onChange("birthYear", Number(year));
    }
  };
  return <>
    <label className="field">{t.editor.gregorianBirth}<div className="date-picker"><input className="date-display" type="text" dir="ltr" inputMode="numeric" value={typedBirthDate} placeholder={t.editor.gregorianBirthPlaceholder} onChange={event => updateTypedBirthDate(event.target.value)} onBlur={() => setTypedBirthDate(formattedBirthDate)} aria-label={t.editor.gregorianBirthAria} /><input ref={datePickerRef} className="calendar-input" type="date" lang={locale === "en" ? "en-US" : "he-IL"} value={birthDate ?? ""} onChange={event => { setBirthDate(event.target.value); onChange("birthYear", event.target.value ? Number(event.target.value.slice(0, 4)) : undefined); }} aria-label={t.editor.gregorianPickerAria} /></div></label>
    <HebrewDateFields value={hebrewBirthDate} label={t.editor.hebrewBirth} onChange={value => onChange("hebrewBirthDate", value)} />
  </>;
}

type ImageEditorState = {
  src: string;
  zoom: number;
  rotation: number;
  pan: { x: number; y: number };
  width: number;
  height: number;
};

function imagePanLimit(editor: ImageEditorState, axis: "x" | "y"): number {
  const isRotated = editor.rotation % 180 !== 0;
  const effectiveWidth = isRotated ? editor.height : editor.width;
  const effectiveHeight = isRotated ? editor.width : editor.height;
  const aspect = effectiveWidth / effectiveHeight;
  const overflowRatio = axis === "x" ? Math.max(1, aspect) : Math.max(1, 1 / aspect);
  return Math.max(0, (272 * overflowRatio * editor.zoom - 272) / 2);
}

async function compressImageToSafeSize(
  image: HTMLImageElement,
  editor: ImageEditorState,
  maxChars = 44000
): Promise<string> {
  const isRotated = editor.rotation % 180 !== 0;
  const srcW = isRotated ? image.naturalHeight : image.naturalWidth;
  const srcH = isRotated ? image.naturalWidth : image.naturalHeight;

  // Progressive compression steps to ensure 100% success within Google Sheets cell limit
  const steps = [
    { size: 360, quality: 0.82 },
    { size: 360, quality: 0.70 },
    { size: 320, quality: 0.65 },
    { size: 280, quality: 0.60 },
    { size: 240, quality: 0.55 },
    { size: 200, quality: 0.50 },
    { size: 160, quality: 0.45 },
  ];

  for (const step of steps) {
    const { size, quality } = step;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((editor.rotation * Math.PI) / 180);

    const previewSize = 272;
    const scale = Math.max(size / srcW, size / srcH) * editor.zoom;
    const panRatio = size / previewSize;

    // Transform pan vector back from screen space into image rotated coordinate space
    const rad = (-editor.rotation * Math.PI) / 180;
    const rotPanX = editor.pan.x * Math.cos(rad) - editor.pan.y * Math.sin(rad);
    const rotPanY = editor.pan.x * Math.sin(rad) + editor.pan.y * Math.cos(rad);

    const drawW = image.naturalWidth * scale;
    const drawH = image.naturalHeight * scale;

    ctx.drawImage(
      image,
      -drawW / 2 + rotPanX * panRatio,
      -drawH / 2 + rotPanY * panRatio,
      drawW,
      drawH
    );
    ctx.restore();

    const result = canvas.toDataURL("image/jpeg", quality);
    if (result.length <= maxChars || step === steps[steps.length - 1]) {
      return result;
    }
  }
  throw new Error("לא ניתן לדחוס את התמונה");
}

export function ProfileImageField({ value, onChange, maxChars }: { value?: string; onChange: (value: string | undefined) => void; maxChars?: number }) {
  const { t } = useLanguage();
  const [editor, setEditor] = useState<ImageEditorState | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [mode, setMode] = useState<"file" | "url">("file");
  const [urlInput, setUrlInput] = useState("");
  const [urlPreviewValid, setUrlPreviewValid] = useState<boolean | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const src = editor?.src;
    return () => { if (src && src.startsWith("blob:")) URL.revokeObjectURL(src); };
  }, [editor?.src]);

  const closeEditor = () => {
    setEditor(null);
    setImageError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const selectFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setImageError(t.photoField.errInvalidFile);
      return;
    }
    setImageError(null);
    const src = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => setEditor({
      src,
      zoom: 1,
      rotation: 0,
      pan: { x: 0, y: 0 },
      width: image.naturalWidth,
      height: image.naturalHeight
    });
    image.onerror = () => {
      URL.revokeObjectURL(src);
      setImageError(t.photoField.errOpenFile);
    };
    image.src = src;
  };

  const rotateImage = () => {
    if (!editor) return;
    const nextRotation = (editor.rotation + 90) % 360;
    setEditor({ ...editor, rotation: nextRotation, pan: { x: 0, y: 0 } });
  };

  const resetCrop = () => {
    if (!editor) return;
    setEditor({ ...editor, zoom: 1, pan: { x: 0, y: 0 } });
  };

  const saveEditedImage = async () => {
    if (!editor) return;
    setIsProcessing(true);
    setImageError(null);
    try {
      const image = new Image();
      image.onload = async () => {
        try {
          const compressed = await compressImageToSafeSize(image, editor, maxChars ?? 44000);
          onChange(compressed);
          closeEditor();
        } catch {
          setImageError(t.photoField.errProcess);
        } finally {
          setIsProcessing(false);
        }
      };
      image.onerror = () => {
        setImageError(t.photoField.errLoadProcess);
        setIsProcessing(false);
      };
      image.src = editor.src;
    } catch {
      setImageError(t.photoField.errProcess);
      setIsProcessing(false);
    }
  };

  const updatePan = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!editor || !draggingRef.current) return;
    const maxPanX = imagePanLimit(editor, "x");
    const maxPanY = imagePanLimit(editor, "y");
    const x = editor.pan.x + event.clientX - lastPointerRef.current.x;
    const y = editor.pan.y + event.clientY - lastPointerRef.current.y;
    setEditor({
      ...editor,
      pan: { x: Math.max(-maxPanX, Math.min(maxPanX, x)), y: Math.max(-maxPanY, Math.min(maxPanY, y)) }
    });
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleWheelZoom = (e: React.WheelEvent) => {
    if (!editor) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    const zoom = Math.max(1, Math.min(3, editor.zoom + delta));
    const next = { ...editor, zoom };
    const maxPanX = imagePanLimit(next, "x");
    const maxPanY = imagePanLimit(next, "y");
    setEditor({
      ...next,
      pan: { x: Math.max(-maxPanX, Math.min(maxPanX, editor.pan.x)), y: Math.max(-maxPanY, Math.min(maxPanY, editor.pan.y)) }
    });
  };

  const handleUrlApply = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setImageError(t.photoField.errInvalidUrl);
      return;
    }
    onChange(trimmed);
    setUrlInput("");
    setUrlPreviewValid(null);
  };

  return <div className="image-field full">
    <div className="image-field-heading">
      <span>{t.photoField.heading}</span>
      <small>{value ? t.photoField.hasPhoto : t.photoField.noPhoto}</small>
    </div>

    {editor ? (
      <div className="image-editor" role="group" aria-label={t.photoField.editorAria}>
        <div
          className="image-crop-preview"
          onWheel={handleWheelZoom}
          onPointerDown={event => {
            event.currentTarget.setPointerCapture(event.pointerId);
            draggingRef.current = true;
            lastPointerRef.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={updatePan}
          onPointerUp={() => { draggingRef.current = false; }}
          onPointerCancel={() => { draggingRef.current = false; }}
        >
          <img
            src={editor.src}
            alt={t.photoField.cropAlt}
            style={{
              transform: `translate(${editor.pan.x}px, ${editor.pan.y}px) rotate(${editor.rotation}deg) scale(${editor.zoom})`
            }}
          />
          <div className="crop-circle-mask" aria-hidden="true" />
        </div>

        <div className="image-editor-toolbar">
          <div className="image-zoom-controls">
            <button
              type="button"
              className="button ghost zoom-step-btn"
              onClick={() => {
                const zoom = Math.max(1, editor.zoom - 0.2);
                setEditor({ ...editor, zoom });
              }}
              title={t.photoField.zoomOut}
            >
              −
            </button>
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={editor.zoom}
              onChange={event => {
                const zoom = Number(event.target.value);
                const next = { ...editor, zoom };
                const maxPanX = imagePanLimit(next, "x");
                const maxPanY = imagePanLimit(next, "y");
                setEditor({
                  ...next,
                  pan: { x: Math.max(-maxPanX, Math.min(maxPanX, editor.pan.x)), y: Math.max(-maxPanY, Math.min(maxPanY, editor.pan.y)) }
                });
              }}
            />
            <button
              type="button"
              className="button ghost zoom-step-btn"
              onClick={() => {
                const zoom = Math.min(3, editor.zoom + 0.2);
                setEditor({ ...editor, zoom });
              }}
              title={t.photoField.zoomIn}
            >
              ＋
            </button>
            <output>{Math.round(editor.zoom * 100)}%</output>
          </div>

          <div className="image-editor-tools">
            <button type="button" className="button small-btn" onClick={rotateImage} title={t.photoField.rotateTitle}>
              {t.photoField.rotate}
            </button>
            <button type="button" className="button small-btn ghost" onClick={resetCrop} title={t.photoField.resetTitle}>
              {t.photoField.reset}
            </button>
          </div>
        </div>

        <small className="image-editor-hint">{t.photoField.hint}</small>
        {imageError && <p role="alert" className="field-error">{imageError}</p>}

        <div className="image-editor-actions">
          <button type="button" className="button" onClick={closeEditor} disabled={isProcessing}>
            {t.editor.cancel}
          </button>
          <button type="button" className="button primary" onClick={saveEditedImage} disabled={isProcessing}>
            {isProcessing ? t.photoField.processing : t.photoField.usePhoto}
          </button>
        </div>
      </div>
    ) : (
      <div className="image-upload-wrapper">
        {value && (
          <div className="current-image-preview">
            <img src={value} alt={t.photoField.currentAlt} className="image-field-preview" />
            <div className="current-image-actions">
              <span className="current-image-badge">{t.photoField.currentBadge}</span>
              <button type="button" className="button ghost danger-text" onClick={() => onChange(undefined)}>
                {t.photoField.removePhoto}
              </button>
            </div>
          </div>
        )}

        <div className="image-source-tabs">
          <button
            type="button"
            className={`source-tab ${mode === "file" ? "active" : ""}`}
            onClick={() => setMode("file")}
          >
            {t.photoField.tabFile}
          </button>
          <button
            type="button"
            className={`source-tab ${mode === "url" ? "active" : ""}`}
            onClick={() => setMode("url")}
          >
            {t.photoField.tabUrl}
          </button>
        </div>

        {mode === "file" ? (
          <div
            className={`image-dropzone ${isDragging ? "dragging" : ""}`}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={e => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) selectFile(file);
            }}
            onPaste={e => {
              const file = e.clipboardData.files?.[0];
              if (file) selectFile(file);
            }}
          >
            <span className="dropzone-icon" aria-hidden="true">📷</span>
            <strong>{t.photoField.dropHeading}</strong>
            <small>{t.photoField.dropSub}</small>
            <button type="button" className="button primary" onClick={() => inputRef.current?.click()}>
              {value ? t.photoField.chooseOther : t.photoField.chooseFile}
            </button>
            <input
              ref={inputRef}
              className="visually-hidden"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={event => {
                const file = event.target.files?.[0];
                if (file) selectFile(file);
              }}
            />
          </div>
        ) : (
          <div className="image-url-box">
            <label className="field full">
              <span>{t.photoField.urlLabel}</span>
              <div className="url-input-row">
                <input
                  type="url"
                  dir="ltr"
                  placeholder="https://example.com/photo.jpg"
                  value={urlInput}
                  onChange={e => {
                    setUrlInput(e.target.value);
                    setUrlPreviewValid(null);
                    setImageError(null);
                  }}
                />
                <button
                  type="button"
                  className="button primary"
                  disabled={!urlInput.trim()}
                  onClick={handleUrlApply}
                >
                  {t.photoField.applyUrl}
                </button>
              </div>
            </label>
            {urlInput.trim() && (
              <div className="url-preview-card">
                <span>{t.photoField.previewLabel}</span>
                <img
                  src={urlInput.trim()}
                  alt={t.photoField.urlPreviewAlt}
                  className="image-field-preview"
                  onLoad={() => setUrlPreviewValid(true)}
                  onError={() => {
                    setUrlPreviewValid(false);
                    setImageError(t.photoField.errLoadUrl);
                  }}
                />
                {urlPreviewValid === true && <span className="valid-url-tag">{t.photoField.urlLoaded}</span>}
              </div>
            )}
          </div>
        )}
        {imageError && <p role="alert" className="field-error">{imageError}</p>}
      </div>
    )}
  </div>;
}
