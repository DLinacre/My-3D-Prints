"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, WifiOff } from "lucide-react";
import { Modal } from "./Modal";
import { useClientValue } from "@/lib/localStore";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted"; platform: string } | { outcome: "dismissed"; platform: string }>;
}

let deferredPromptEvent: BeforeInstallPromptEvent | null = null;
let canPromptSnapshot = false;
const promptListeners = new Set<() => void>();

function setDeferredPrompt(event: BeforeInstallPromptEvent | null) {
  deferredPromptEvent = event;
  const next = event !== null;
  if (next !== canPromptSnapshot) {
    canPromptSnapshot = next;
    promptListeners.forEach((l) => l());
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setDeferredPrompt(event as BeforeInstallPromptEvent);
  });
  window.addEventListener("appinstalled", () => {
    setDeferredPrompt(null);
    installedOverride = true;
    installListeners.forEach((l) => l());
  });
}

let installedOverride = false;
const installListeners = new Set<() => void>();

function subscribeInstallPrompt(listener: () => void) {
  promptListeners.add(listener);
  return () => {
    promptListeners.delete(listener);
  };
}

function subscribeStandalone(listener: () => void) {
  const mq = window.matchMedia("(display-mode: standalone)");
  const isStandaloneNav = "standalone" in window.navigator;
  mq.addEventListener("change", listener);
  installListeners.add(listener);
  void isStandaloneNav;
  return () => {
    mq.removeEventListener("change", listener);
    installListeners.delete(listener);
  };
}

function getStandaloneSnapshot(): boolean {
  if (installedOverride) return true;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Offline caching is progressive enhancement; never break app rendering.
      });
    };
    if (document.readyState === "complete") {
      register();
      return;
    }
    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);
  return null;
}

function subscribeOnline(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

export function OnlineIndicator() {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  if (online) return null;

  return (
    <span className="badge bg-amber-soft text-amber border-amber/40" role="status">
      <WifiOff className="h-4 w-4" aria-hidden="true" />
      Offline — saved lessons &amp; projects still work
    </span>
  );
}

export function InstallPWAButton({ compact = false }: { compact?: boolean }) {
  const canPrompt = useSyncExternalStore(subscribeInstallPrompt, () => canPromptSnapshot, () => false);
  const installed = useSyncExternalStore(subscribeStandalone, getStandaloneSnapshot, () => false);
  const isIOS = useClientValue(() => /iphone|ipad|ipod/i.test(window.navigator.userAgent), false);
  const [showHelp, setShowHelp] = useState(false);

  if (installed) return null;

  const handleClick = async () => {
    if (canPrompt && deferredPromptEvent) {
      const promptEvent = deferredPromptEvent;
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowHelp(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={compact ? "btn btn-ghost !min-h-11 !py-2 !px-3 !text-sm" : "btn btn-secondary"}
      >
        <Download className="h-5 w-5" aria-hidden="true" />
        Install app
      </button>
      <Modal
        open={showHelp}
        onClose={() => setShowHelp(false)}
        title="Install My 3D Prints like an app"
        description="Free. Uses no extra account. Works from your desktop or Start menu."
      >
        {isIOS ? (
          <ol className="space-y-3 text-lg list-decimal pl-6">
            <li>Tap the <strong>Share</strong> button in Safari.</li>
            <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
            <li>Tap <strong>Add</strong> at the top right.</li>
          </ol>
        ) : (
          <ol className="space-y-3 text-lg list-decimal pl-6">
            <li>
              In Microsoft Edge or Google Chrome, look at the right end of the address bar for the{" "}
              <strong>install icon</strong> (a screen with a down arrow).
            </li>
            <li>
              Or open the browser <strong>⋮ / … menu</strong> → <strong>Apps</strong> →{" "}
              <strong>Install My 3D Prints</strong> (Edge: <strong>Apps → Install this site as an app</strong>).
            </li>
            <li>Click <strong>Install</strong>. A desktop shortcut and Start Menu entry will be created.</li>
          </ol>
        )}
        <p className="mt-4 text-sm text-muted">
          Note: Browsers only offer one-click install after you have visited over HTTPS (or localhost). Your projects
          stay in the browser profile you install from.
        </p>
        <button type="button" onClick={() => setShowHelp(false)} className="btn btn-primary w-full mt-5" data-autofocus>
          Got it
        </button>
      </Modal>
    </>
  );
}
