"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  dismissNotice,
  getConsent,
  getNoticeVisible,
  getServerConsent,
  subscribeConsent,
} from "@/lib/consent";
import { initPixel, pixelEnabled, setPixelAllowed, track } from "@/lib/pixel";

/**
 * Loads the Meta Pixel on every page unless the visitor opted out (localStorage "bcp-tracking-consent" is exactly
 * "denied"). No key means on. The opt-out switch lives on /privacy and takes effect immediately, no reload.
 */
export function PixelScripts() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, getServerConsent);
  const noticeVisible = useSyncExternalStore(subscribeConsent, getNoticeVisible, () => false);
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  const wasOn = useRef<boolean | null>(null);

  useEffect(() => {
    if (consent === "unknown") return; // server render, before hydration
    const on = consent === "granted";
    if (on) initPixel();
    // Only talk to Meta's script when the state really changed (not on first load), so a normal visit is untouched.
    if (wasOn.current !== null && wasOn.current !== on) setPixelAllowed(on);
    wasOn.current = on;
  }, [consent]);

  useEffect(() => {
    if (consent !== "granted") return;
    if (lastPath.current !== null && lastPath.current !== pathname) track("PageView");
    lastPath.current = pathname;
  }, [pathname, consent]);

  if (!pixelEnabled) return null;

  return (
    <>
      {consent === "granted" && (
        <Script id="meta-pixel" src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />
      )}
      {noticeVisible && <Notice />}
    </>
  );
}

/** First visit only. It informs, it does not ask: closing it changes nothing about tracking. */
function Notice() {
  return (
    <div
      role="region"
      aria-label="Ads measurement notice"
      className="fixed bottom-3 left-3 z-40 max-w-[20rem] rounded-xl border border-navy-line bg-navy-raised py-3 pl-4 pr-2 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.6)] sm:bottom-4 sm:left-4"
    >
      <div className="flex items-start gap-1">
        <p className="text-[0.85rem] leading-snug text-mist">
          Hum apne ads samajhne ke liye Meta Pixel use karte hain.{" "}
          <Link href="/privacy" className="text-cream underline">
            Details aur opt-out: Privacy
          </Link>
        </p>
        <button
          type="button"
          onClick={dismissNotice}
          aria-label="Notice band karein"
          className="-mt-1 grid size-11 shrink-0 place-items-center rounded-full text-lg text-mist transition-colors hover:text-cream"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
  );
}
