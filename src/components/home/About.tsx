import { BookOpen, Filter, MessageCircle } from "lucide-react";
import { site } from "@/lib/site";
import { Section } from "../Section";

const journey = [
  {
    icon: BookOpen,
    title: "Padha",
    body: `${site.booksRead} parenting books, research articles aur expert guides.`,
  },
  {
    icon: Filter,
    title: "Chuna",
    body: "Sirf wahi baatein rakhi jo ek normal Indian ghar mein, ek thaki hui shaam ko bhi kaam aayein.",
  },
  {
    icon: MessageCircle,
    title: "Aasaan words mein likha",
    body: "Theory hata ke, seedhe woh lines jo aap us pal mein bachche se bol sakein.",
  },
];

export function About() {
  return (
    <Section id="about" tone="raised">
      <div className="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-16">
        <div>
          <p className="font-display text-[clamp(4.5rem,12vw,8rem)] leading-none font-extrabold tracking-[-0.04em] text-orange">
            {site.booksRead}
          </p>
          <p className="mt-3 max-w-xs text-xl font-semibold text-cream">
            books aur anginat articles padhne ke baad bani hai ye guide.
          </p>
        </div>

        <div className="max-w-2xl">
          <h2 id="about-title" className="text-[clamp(1.875rem,3.2vw+1rem,3rem)] font-bold">
            Ye guide kaise bani
          </h2>
          <p className="mt-5 text-lg text-mist">
            Parenting pe bahut kuch likha gaya hai, par thake hue parent ke paas itna padhne ka time nahi hota. Isliye
            humne woh kaam aapke liye kiya, aur aapke bachche ke liye sabse kaam ki cheezein chun ke ek jagah rakh di.
          </p>

          <ol className="mt-8 grid gap-6">
            {journey.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-full border border-navy-line bg-navy text-mint"
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-cream">{title}</h3>
                  <p className="mt-1 text-mist">{body}</p>
                </div>
              </li>
            ))}
          </ol>

          <a
            href={site.instagramUrl}
            rel="noopener"
            className="mt-8 inline-flex min-h-11 items-center font-semibold text-orange underline"
          >
            Instagram pe milte hain
          </a>
        </div>
      </div>
    </Section>
  );
}
