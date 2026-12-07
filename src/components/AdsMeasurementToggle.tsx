"use client";

import { useSyncExternalStore } from "react";
import { getConsent, getServerConsent, setConsent, subscribeConsent } from "@/lib/consent";
import { pixelEnabled } from "@/lib/pixel";

/** The opt-out. Writes "denied" or "granted" to the same key the pixel reads, and applies instantly. */
export function AdsMeasurementToggle() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, getServerConsent);
  if (!pixelEnabled) return null;

  const ready = consent !== "unknown";
  const on = consent === "granted";

  return (
    <div className="not-prose my-4 flex items-center justify-between gap-4 rounded-2xl border border-navy-line bg-navy-raised p-4">
      <div>
        <p id="ads-measurement-label" className="font-semibold text-cream">
          Ads measurement
        </p>
        <p className="mt-1 text-[0.9rem] text-mist" aria-live="polite">
          {!ready ? "Loading…" : on ? "On: Meta Pixel chal raha hai." : "Off: Meta ko kuch nahi bheja ja raha."}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={ready ? on : undefined}
        aria-labelledby="ads-measurement-label"
        disabled={!ready}
        onClick={() => setConsent(on ? "denied" : "granted")}
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors disabled:opacity-50 ${
          on ? "border-orange bg-orange" : "border-mist/50 bg-navy"
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block size-6 rounded-full bg-cream shadow transition-transform ${
            on ? "translate-x-7" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
