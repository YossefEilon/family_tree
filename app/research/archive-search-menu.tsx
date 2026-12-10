"use client";

import { useEffect, useRef, useState } from "react";
import type { PersonGapRecord } from "@/lib/research/gaps";
import { ExternalLinkIcon, UiIcon } from "../ui-icon";

export interface ArchiveSearchMenuProps {
  links: PersonGapRecord["searchLinks"];
  lang?: "he" | "en";
  ariaLabel?: string;
}

/** Compact dropdown consolidating the 4 external genealogy archive links into one clean button. */
export function ArchiveSearchMenu({
  links,
  lang = "he",
  ariaLabel,
}: ArchiveSearchMenuProps) {
  const [open, setOpen] = useState(false);
  const [flipUp, setFlipUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const handleToggle = () => {
    setOpen(prev => {
      const next = !prev;
      if (next && ref.current && typeof window !== "undefined") {
        const rect = ref.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        setFlipUp(spaceBelow < 185 && spaceAbove > spaceBelow);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const items = [
    { label: "MyHeritage", href: links.myHeritage },
    { label: "JewishGen", href: links.jewishGen },
    { label: "Geni", href: links.geni },
    { label: "BillionGraves", href: links.billionGraves },
  ];

  return (
    <div ref={ref} className="archive-menu" aria-label={ariaLabel}>
      <button
        type="button"
        className={`archive-menu-trigger${open ? " open" : ""}`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={handleToggle}
      >
        <UiIcon name="research" size="xs" />
        <span>{lang === "he" ? "חפש בארכיונים" : "Search Archives"}</span>
        <svg
          className={`archive-menu-chevron${open ? " open" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          className={`archive-menu-dropdown ${lang === "he" ? "rtl" : "ltr"}${flipUp ? " flip-up" : ""}`}
          role="menu"
        >
          {items.map(item => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="archive-menu-item"
            >
              <span>{item.label}</span>
              <ExternalLinkIcon />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default ArchiveSearchMenu;
