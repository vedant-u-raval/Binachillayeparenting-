import { situations } from "@/data/content";
import { mainProduct } from "@/data/products";
import { IncludedList } from "../IncludedList";
import { Section } from "../Section";
import { SituationCard } from "../SituationCard";

export function Inside() {
  return (
    <Section
      id="inside"
      title="Andar kya hai"
      intro="10 situations jo lagbhag har ghar mein aati hain. Har ek ke saath, us pal mein bolne ke exact words."
    >
      <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
        <ul className="grid gap-4 sm:grid-cols-2">
          {situations.map(({ icon: Icon, title, words }) => (
            <li key={title}>
              <SituationCard>
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange/15">
                    <Icon className="size-5 text-ink" strokeWidth={2} />
                  </span>
                  <h3 className="text-lg font-bold">{title}</h3>
                </div>
                <p className="voice mt-4 text-[1.0625rem] leading-snug">“{words}”</p>
              </SituationCard>
            </li>
          ))}
        </ul>

        <aside className="lg:order-first">
          <div className="lg:sticky lg:top-24">
            <h3 className="text-2xl font-bold">Saath mein ye bhi</h3>
            <IncludedList items={mainProduct.includes.slice(2)} className="mt-5 text-lg" />
            <p className="mt-6 text-mist">
              {mainProduct.format}. {mainProduct.pages}.
            </p>
          </div>
        </aside>
      </div>
    </Section>
  );
}
