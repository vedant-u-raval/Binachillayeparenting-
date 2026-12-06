import { painPoints } from "@/data/content";
import { Section } from "../Section";

export function PainPoints() {
  return (
    <Section id="roz-ki-baat" tone="raised" title="Kya aap ye roz jhel rahe hain?">
      <ul className="grid border-t border-navy-line sm:grid-cols-2 sm:gap-x-12">
        {painPoints.map((point) => (
          <li key={point} className="flex gap-4 border-b border-navy-line py-5 text-lg sm:text-xl">
            <span aria-hidden="true" className="mt-[0.6em] size-2.5 shrink-0 rounded-full bg-orange" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <p className="voice mt-12 max-w-2xl text-[1.375rem] leading-snug sm:text-[1.75rem]">
        Ye bahut se gharon ki shaam hai. Us waqt bas sahi words haath mein nahi hote. Ye guide wahi words deti hai.
      </p>
    </Section>
  );
}
