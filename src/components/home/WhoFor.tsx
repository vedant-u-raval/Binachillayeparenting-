import { X } from "lucide-react";
import { forYou, notForYou } from "@/data/content";
import { IncludedList } from "../IncludedList";
import { Section } from "../Section";

export function WhoFor() {
  return (
    <Section id="who" title="Kiske liye hai, kiske liye nahi" intro="Seedhi baat, taaki aap sahi faisla le sakein.">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="on-cream rounded-2xl bg-cream p-6 sm:p-8">
          <h3 className="text-2xl font-bold">Ye aapke liye hai, agar</h3>
          <IncludedList items={forYou} className="mt-6 text-lg" />
        </div>
        <div className="rounded-2xl border border-navy-line p-6 sm:p-8">
          <h3 className="text-2xl font-bold">Ye aapke liye nahi hai, agar</h3>
          <ul className="mt-6 space-y-3 text-lg text-mist">
            {notForYou.map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[0.2em] grid size-6 shrink-0 place-items-center rounded-full border border-mist/50"
                >
                  <X className="size-3.5" strokeWidth={3} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
