"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { getConsent, getServerConsent, setConsent, subscribeConsent } from "@/lib/consent";
import { initPixel, pixelEnabled, track } from "@/lib/pixel";

export function PixelScripts() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, getServerConsent);
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (consent === "granted") initPixel();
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
      {consent === "undecided" && <ConsentBar />}
    </>
  );
}

function ConsentBar() {
  return (
    <div
      role="region"
      aria-label="Tracking consent"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-navy-line bg-navy-raised p-4 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] sm:inset-x-6"
    >
      <p className="text-[0.95rem] text-mist">
        Hum ads ko behtar samajhne ke liye Meta Pixel use karte hain. Aapka data becha nahi jaata.{" "}
        <Link href="/privacy" className="text-cream underline">
          Privacy
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => setConsent("granted")}
          className="min-h-11 flex-1 rounded-full bg-orange px-4 font-semibold text-navy transition-colors hover:bg-orange-deep"
        >
          Theek hai
        </button>
        <button
          type="button"
          onClick={() => setConsent("denied")}
          className="min-h-11 flex-1 rounded-full border border-mist/40 px-4 font-semibold text-cream transition-colors hover:border-cream"
        >
          Nahi, shukriya
        </button>
      </div>
    </div>
  );
}
