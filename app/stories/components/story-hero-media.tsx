"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../language-provider";

export interface StoryHeroImage {
  src: string;
  alt: string;
  caption: string;
}

export interface VideoCaptionCue {
  /** Normalized progress start [0..1] */
  from: number;
  /** Normalized progress end [0..1] */
  to: number;
  text: string;
}

interface StoryHeroMediaProps {
  heroImage: StoryHeroImage;
  heroVideo?: string;
  transcriptTitle?: string;
  transcriptText?: string;
  captions?: VideoCaptionCue[];
}

function VolumeXIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  );
}

function Volume2Icon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function PlayIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
    >
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function RestartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

/**
 * Renders the story overview hero media: an autoplaying (muted) video player
 * with synchronized live captions, an unobstructed control bar below the video,
 * progress bar, and optional text transcript when `heroVideo` is provided.
 */
export function StoryHeroMedia({
  heroImage,
  heroVideo,
  transcriptTitle,
  transcriptText,
  captions = [],
}: StoryHeroMediaProps) {
  const { locale, dir } = useLanguage();
  const isEn = locale === "en";
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Sync Safari/iOS muted property and respect prefers-reduced-motion.
  useEffect(() => {
    if (!heroVideo || typeof window === "undefined") return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = isMuted;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotionPreference = (reduced: boolean) => {
      setPrefersReducedMotion(reduced);
      if (reduced) {
        video.pause();
        setIsPlaying(false);
      } else {
        video.muted = true;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            setIsPlaying(false);
          });
        }
      }
    };

    applyMotionPreference(mediaQuery.matches);

    const onChange = (event: MediaQueryListEvent) => {
      applyMotionPreference(event.matches);
    };
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, [heroVideo]);

  // Keep DOM video.muted in sync with state for Safari/iOS.
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  if (!heroVideo) {
    return (
      <figure className="podlowski-figure">
        <img src={heroImage.src} alt={heroImage.alt} className="podlowski-img" />
        <figcaption>{heroImage.caption}</figcaption>
      </figure>
    );
  }

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      video.play().catch(() => {});
    }
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const handleRestart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {});
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration || !Number.isFinite(video.duration)) return;
    setProgress(Math.min(100, Math.max(0, (video.currentTime / video.duration) * 100)));
  };

  const norm = progress / 100;
  const activeCaption =
    showCaptions && captions.length > 0
      ? (captions.find((c) => norm >= c.from && norm < c.to)?.text ?? captions[0]?.text)
      : null;

  const muteLabel = isMuted
    ? isEn
      ? "Play music"
      : "הפעל מוזיקה"
    : isEn
      ? "Mute"
      : "השתק";
  const playLabel = isPlaying ? (isEn ? "Pause" : "השהה") : isEn ? "Play" : "נגן";
  const restartLabel = isEn ? "Restart" : "התחל מהתחלה";
  const captionsLabel = isEn ? "Captions" : "כתוביות";

  return (
    <figure className="podlowski-figure">
      <div className="story-hero-video-wrap">
        <video
          ref={videoRef}
          className="story-hero-video"
          src={heroVideo}
          poster={heroImage.src}
          autoPlay={!prefersReducedMotion}
          muted={isMuted}
          loop
          playsInline
          preload="metadata"
          aria-label={heroImage.alt}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onVolumeChange={() => {
            if (videoRef.current) {
              setIsMuted(videoRef.current.muted);
            }
          }}
        />

        {prefersReducedMotion && !isPlaying && (
          <button
            type="button"
            className="story-hero-center-play"
            onClick={handleTogglePlay}
            aria-label={isEn ? "Play video" : "הפעל סרטון"}
            title={isEn ? "Play video" : "הפעל סרטון"}
          >
            <PlayIcon size={28} />
          </button>
        )}

        {activeCaption && (
          <div className="story-hero-caption-overlay" dir={dir} aria-live="off">
            <span>{activeCaption}</span>
          </div>
        )}

        <div className="story-hero-progress-track" aria-hidden="true">
          <div className="story-hero-progress-fill" style={{ width: `${progress.toFixed(1)}%` }} />
        </div>
      </div>

      <div
        className="story-hero-controls-bar"
        dir={dir}
        role="group"
        aria-label={isEn ? "Video and audio controls" : "פקדי סרטון ושמע"}
      >
        <button
          type="button"
          className="story-hero-bar-btn story-hero-bar-primary"
          onClick={handleToggleMute}
          aria-pressed={!isMuted}
          aria-label={muteLabel}
          title={muteLabel}
        >
          {isMuted ? <VolumeXIcon /> : <Volume2Icon />}
          <span>{muteLabel}</span>
        </button>

        <button
          type="button"
          className="story-hero-bar-btn"
          onClick={handleTogglePlay}
          aria-pressed={isPlaying}
          aria-label={playLabel}
          title={playLabel}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon size={15} />}
          <span>{playLabel}</span>
        </button>

        <button
          type="button"
          className="story-hero-bar-btn story-hero-bar-icon"
          onClick={handleRestart}
          aria-label={restartLabel}
          title={restartLabel}
        >
          <RestartIcon />
        </button>

        {captions.length > 0 && (
          <button
            type="button"
            className={`story-hero-bar-btn ${showCaptions ? "is-active" : ""}`}
            onClick={() => setShowCaptions((prev) => !prev)}
            aria-pressed={showCaptions}
            aria-label={captionsLabel}
            title={captionsLabel}
          >
            <span aria-hidden="true">CC</span>
          </button>
        )}
      </div>

      <figcaption>{heroImage.caption}</figcaption>
      {transcriptText && (
        <details className="story-hero-transcript">
          <summary>{transcriptTitle ?? (isEn ? "Read video timeline summary" : "תקציר ציר הזמן בסרטון")}</summary>
          <p>{transcriptText}</p>
        </details>
      )}
    </figure>
  );
}
