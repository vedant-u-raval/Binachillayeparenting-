import { Plus } from "lucide-react";

export type FaqItem = { q: string; a: string };

export function Faq({ items, tone = "navy" }: { items: FaqItem[]; tone?: "navy" | "cream" }) {
  const line = tone === "cream" ? "border-ink/15" : "border-navy-line";
  const answer = tone === "cream" ? "text-ink-soft" : "text-mist";
  return (
    <div className={`border-t ${line}`}>
      {items.map((item) => (
        <details key={item.q} className={`group border-b ${line}`}>
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-4 text-left text-lg font-semibold">
            <span>{item.q}</span>
            <Plus
              aria-hidden="true"
              className="faq-icon size-5 shrink-0 text-orange transition-transform duration-300"
            />
          </summary>
          <p className={`max-w-[65ch] pb-6 ${answer}`}>{item.a}</p>
        </details>
      ))}
    </div>
  );
}
