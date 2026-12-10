"use client";

import React, { useEffect } from "react";
import { renderBidiText } from "./render-links";

interface StoryModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  badge?: string;
  badgeClassName?: string;
  closeLabel: string;
  maxWidth?: string;
  children: React.ReactNode;
}

export function StoryModal({
  open,
  onClose,
  title,
  subtitle,
  badge,
  badgeClassName,
  closeLabel,
  maxWidth,
  children,
}: StoryModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="stories-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="stories-modal-card"
        style={maxWidth ? { maxWidth } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || badge) && (
          <div className="stories-modal-header">
            <div className="stories-modal-title-group">
              {badge && <span className={`wing-tag ${badgeClassName ?? "story-modal-badge"}`}>{renderBidiText(badge)}</span>}
              {title && <h3 className="stories-modal-title">{renderBidiText(title)}</h3>}
              {subtitle && <small className="stories-modal-subtitle">{renderBidiText(subtitle)}</small>}
            </div>
            <button
              type="button"
              className="stories-modal-close"
              onClick={onClose}
              aria-label={closeLabel}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
              </svg>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
