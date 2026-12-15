"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { loadMyPersonName, MY_PERSON_CHANGED_EVENT } from "@/lib/perspective";
import { isTrackableAppPath, normalizeUsagePath, type UsageDevice, type UsageVisitInput } from "@/lib/usage";
import { useLanguage } from "./language-provider";

const SESSION_STORAGE_KEY = "family_tree_usage_session";
const FLUSH_DELAY_MS = 10_000;
const MAX_BATCH_SIZE = 25;

function getOrCreateSessionHash(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().replace(/-/g, "")
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  }
}

function detectDevice(): UsageDevice {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return "tablet";
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return "mobile";
  if (window.innerWidth < 768) return "mobile";
  if (window.innerWidth < 1024 && navigator.maxTouchPoints > 1) return "tablet";
  return "desktop";
}

function getExternalReferrerHost(): string | undefined {
  try {
    if (!document.referrer) return undefined;
    const refUrl = new URL(document.referrer);
    if (refUrl.hostname && refUrl.hostname !== window.location.hostname) {
      return refUrl.hostname.toLowerCase();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function UsageTracker() {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const queueRef = useRef<UsageVisitInput[]>([]);
  const lastTrackedPathRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentReferrerRef = useRef(false);

  const flush = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (queueRef.current.length === 0) return;

    const batch = queueRef.current.splice(0, MAX_BATCH_SIZE);
    const payload = JSON.stringify({ visits: batch });

    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        if (navigator.sendBeacon("/api/usage", blob)) {
          return;
        }
      }
      void fetch("/api/usage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    } catch {
      // Telemetry must never interrupt user navigation.
    }
  };

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flush();
      }
    };
    const onPageHide = () => {
      flush();
    };
    const onMyPersonChanged = () => {
      const currentName = loadMyPersonName();
      for (const item of queueRef.current) {
        if (currentName) {
          item.visitorName = currentName;
        } else {
          delete item.visitorName;
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener(MY_PERSON_CHANGED_EVENT, onMyPersonChanged);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener(MY_PERSON_CHANGED_EVENT, onMyPersonChanged);
      flush();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (navigator.doNotTrack === "1") return;
    if (!pathname || !isTrackableAppPath(pathname)) return;

    const normalizedPath = normalizeUsagePath(pathname);
    if (lastTrackedPathRef.current === normalizedPath) return;
    lastTrackedPathRef.current = normalizedPath;

    const referrerHost = sentReferrerRef.current ? undefined : getExternalReferrerHost();
    sentReferrerRef.current = true;
    const visitorName = loadMyPersonName();

    queueRef.current.push({
      path: normalizedPath,
      locale,
      device: detectDevice(),
      ...(referrerHost ? { referrerHost } : {}),
      ...(visitorName ? { visitorName } : {}),
      sessionHash: getOrCreateSessionHash(),
      timestamp: new Date().toISOString(),
    });

    if (queueRef.current.length >= MAX_BATCH_SIZE) {
      flush();
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(flush, FLUSH_DELAY_MS);
  }, [pathname, locale]);

  return null;
}
