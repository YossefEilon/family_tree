"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "./language-provider";
import { CloseIcon } from "./ui-icon";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "pwa-install-dismissed-at";
const DISMISS_DAYS = 14;

function recentlyDismissed(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

/** Registers the service worker and shows a Hebrew "install app" banner on Chrome for Android. */
export function PwaProvider() {
  const { t } = useLanguage();
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error: unknown) => {
        console.warn("Service worker registration failed", error);
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      if (!recentlyDismissed()) setInstallEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstallEvent(null);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!installEvent) return null;

  const install = async () => {
    await installEvent.prompt();
    await installEvent.userChoice.catch(() => undefined);
    setInstallEvent(null);
  };

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* storage unavailable */
    }
    setInstallEvent(null);
  };

  return (
    <div className="pwa-install" role="region" aria-live="polite" aria-label={t.pwa.ariaLabel}>
      <img className="pwa-install-icon" src="/icons/icon-192.png" alt="" width={24} height={24} />
      <div className="pwa-install-text">
        <strong>{t.pwa.title}</strong>
        <span className="pwa-install-subtitle">{t.pwa.subtitle}</span>
      </div>
      <button type="button" className="pwa-install-accept" onClick={() => void install()}>{t.pwa.install}</button>
      <button type="button" className="pwa-install-dismiss" onClick={dismiss} aria-label={t.pwa.dismissAria}><CloseIcon /></button>
    </div>
  );
}
