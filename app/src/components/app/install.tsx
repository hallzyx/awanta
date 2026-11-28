"use client";

import { useEffect, useSyncExternalStore } from "react";

// Instalación como app (PWA): registra el service worker y guarda el evento
// `beforeinstallprompt` (Android/Chrome) para ofrecer «Instalar» en el momento oportuno.
// En iOS no existe ese evento: se muestra la guía Compartir → Agregar a inicio.

interface BIPEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type InstallState = { deferred: BIPEvent | null; installed: boolean; ios: boolean };
let state: InstallState = { deferred: null, installed: false, ios: false };
const subs = new Set<() => void>();
const set = (s: Partial<InstallState>) => {
  state = { ...state, ...s };
  subs.forEach((f) => f());
};
const SERVER: InstallState = { deferred: null, installed: false, ios: false };

export function InstallSetup() {
  useEffect(() => {
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    const ua = navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && "ontouchend" in document);
    set({ installed: Boolean(standalone), ios });
    const onPrompt = (e: Event) => {
      e.preventDefault();
      set({ deferred: e as BIPEvent });
    };
    const onInstalled = () => set({ installed: true, deferred: null });
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        /* sin service worker la app funciona igual, solo sin pantalla offline */
      });
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  return null;
}

export function useInstall() {
  const s = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
    () => SERVER,
  );
  return {
    installed: s.installed,
    canPrompt: Boolean(s.deferred),
    isIOS: s.ios,
    async prompt() {
      const d = state.deferred;
      if (!d) return false;
      await d.prompt();
      const choice = await d.userChoice.catch(() => ({ outcome: "dismissed" as const }));
      set({ deferred: null, installed: choice.outcome === "accepted" });
      return choice.outcome === "accepted";
    },
  };
}
