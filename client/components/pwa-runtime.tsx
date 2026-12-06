"use client";

import { Download, Share, X } from "lucide-react";
import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaRuntime() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);

    const standalone = window.matchMedia("(display-mode: standalone)").matches || Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    window.setTimeout(() => {
      setIos(isIos);
      if (mobile && !standalone && isIos) setShowBanner(true);
    }, 0);

    const handleInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
      if (mobile && !standalone) setShowBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handleInstall);
    window.addEventListener("appinstalled", () => setShowBanner(false));
    return () => window.removeEventListener("beforeinstallprompt", handleInstall);
  }, []);

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
    setShowBanner(false);
  }

  if (!showBanner) return null;

  return (
    <aside className="fixed bottom-4 left-4 right-4 z-[200] mx-auto max-w-md rounded-2xl border border-cyan-300/30 bg-[#101C3A] p-4 text-[#F4F6FA] shadow-2xl shadow-[#071126]/50" role="dialog" aria-label="Install CHARIS">
      <button type="button" onClick={() => setShowBanner(false)} aria-label="Dismiss install message" className="absolute right-3 top-3 rounded-full p-1 text-[#a9bdd8] hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
      <div className="flex items-start gap-3 pr-6"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00D9F5] text-[#101C3A]"><Download className="h-5 w-5" /></div><div><p className="font-bold">Install CHARIS</p><p className="mt-1 text-sm leading-5 text-[#c9d7eb]">Use CHARIS like a mobile app with quick access from your home screen.</p></div></div>
      {installEvent ? <button type="button" onClick={() => void install()} className="charis-action-primary mt-4 w-full px-4 py-2.5 text-sm">Install app</button> : ios ? <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#16294d] px-3 py-2 text-xs font-semibold text-[#dce7f6]">Tap <Share className="h-4 w-4 text-[#7aeafa]" /> then choose “Add to Home Screen”.</p> : null}
    </aside>
  );
}
