"use client";

import { useId } from "react";

export interface CompletenessRingProps {
  /** Percentage value from 0 to 100. */
  percentage: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/** Indigo-to-gold circular progress ring for the Research tab Tree Completeness KPI. */
export function CompletenessRing({
  percentage,
  size = 58,
  strokeWidth = 6,
  className = "",
}: CompletenessRingProps) {
  const gradId = useId();
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`completeness-ring${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${clamped}%`}
    >
      <svg width={size} height={size} className="completeness-ring-svg" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="65%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E0E7FF"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="completeness-ring-progress"
        />
      </svg>
      <span className="completeness-ring-label">{clamped}%</span>
    </div>
  );
}

export default CompletenessRing;
