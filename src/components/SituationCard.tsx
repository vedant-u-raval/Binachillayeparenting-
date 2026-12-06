"use client";

import { useFinePointer } from "@/lib/useFinePointer";
import SpotlightCard from "./reactbits/SpotlightCard";

const SURFACE = {
  "--spotlight-card-surface": "#fff8ec",
  "--spotlight-card-shadow": "0 14px 30px -18px rgba(0,0,0,0.55)",
} as React.CSSProperties;

/** Spotlight follows the cursor on mouse devices; touch devices get the same card without the effect's JS. */
export function SituationCard({ children }: { children: React.ReactNode }) {
  const finePointer = useFinePointer();

  if (!finePointer) {
    return (
      <div className="on-cream h-full rounded-2xl bg-cream p-5 shadow-[0_14px_30px_-18px_rgba(0,0,0,0.55)]">
        {children}
      </div>
    );
  }

  return (
    <SpotlightCard
      theme="light"
      spotlightColor="#f28c28"
      intensity={0.5}
      spotlightSize={220}
      className="on-cream h-full rounded-2xl! p-5!"
      style={SURFACE}
    >
      {children}
    </SpotlightCard>
  );
}
