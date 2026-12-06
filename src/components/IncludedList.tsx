import { Check } from "lucide-react";

export function IncludedList({
  items,
  className = "",
  compact = false,
}: {
  items: string[];
  className?: string;
  compact?: boolean;
}) {
  return (
    <ul className={`${compact ? "space-y-2" : "space-y-3"} ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span
            aria-hidden="true"
            className={`mt-[0.2em] grid shrink-0 place-items-center rounded-full bg-mint text-navy ${compact ? "size-5" : "size-6"}`}
          >
            <Check className={compact ? "size-3" : "size-3.5"} strokeWidth={3} />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
