import { steps } from "@/data/content";
import { Section } from "../Section";

export function HowItWorks() {
  return (
    <Section id="how" tone="raised" title="Kaise kaam karta hai">
      <ol className="grid gap-8 sm:grid-cols-3 sm:gap-6">
        {steps.map((step, index) => (
          <li key={step.title} className="relative flex gap-5 sm:block">
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-orange font-display text-xl font-extrabold text-navy"
            >
              {index + 1}
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-14 bottom-[-1.5rem] left-6 w-px bg-navy-line sm:top-6 sm:right-[-0.75rem] sm:bottom-auto sm:left-16 sm:h-px sm:w-auto"
              />
            )}
            <div className="sm:mt-5">
              <h3 className="text-xl font-bold">{step.title}</h3>
              <p className="mt-2 max-w-xs text-mist">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
