"use client";

import React, { useEffect, useRef, useState } from "react";

export interface StoryHeroImage {
  src: string;
  alt: string;
  caption: string;
}

interface StoryHeroMediaProps {
  heroImage: StoryHeroImage;
  heroVideo?: string;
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
 * Renders the story overview hero media: an animated video player with
 * top-left heritage audio/playback controls when `heroVideo` is provided,
 * or the standard static editorial illustration otherwise.
 */
export function StoryHeroMedia({ heroImage, heroVideo }: StoryHeroMediaProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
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
            aria-label="הפעל סרטון"
            title="הפעל סרטון"
          >
            <PlayIcon size={28} />
          </button>
        )}

        <div className="story-hero-controls" dir="rtl" role="group" aria-label="פקדי סרטון ושמע">
          <button
            type="button"
            className="story-hero-ctrl-btn story-hero-ctrl-primary"
            onClick={handleToggleMute}
            aria-pressed={!isMuted}
            aria-label={isMuted ? "הפעל מוזיקה" : "השתק"}
            title={isMuted ? "הפעל מוזיקה" : "השתק"}
          >
            {isMuted ? <VolumeXIcon /> : <Volume2Icon />}
            <span>{isMuted ? "הפעל מוזיקה" : "השתק"}</span>
          </button>

          <button
            type="button"
            className="story-hero-ctrl-btn story-hero-ctrl-icon"
            onClick={handleTogglePlay}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? "השהה" : "נגן"}
            title={isPlaying ? "השהה" : "נגן"}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon size={15} />}
          </button>

          <button
            type="button"
            className="story-hero-ctrl-btn story-hero-ctrl-icon"
            onClick={handleRestart}
            aria-label="התחל מהתחלה"
            title="התחל מהתחלה"
          >
            <RestartIcon />
          </button>
        </div>
      </div>
      <figcaption>{heroImage.caption}</figcaption>
    </figure>
  );
}
