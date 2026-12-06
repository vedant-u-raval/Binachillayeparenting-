import { mainProduct } from "@/data/products";
import { Section } from "../Section";

const blocks = [
  { label: "Kya ho raha hai", body: "Situation ko simple shabdon mein samjhaya gaya hai, bina bachche ko label kiye." },
  { label: "Kya bolein", body: "Exact words, jo aap us pal mein bol sakte hain." },
  { label: "Kya na bolein", body: "Woh lines jo aksar baat bigaad deti hain." },
  { label: "Kyun kaam karta hai", body: "Ek-do line ka reason, taaki aap apne words mein bhi bol sakein." },
];

export function SamplePage() {
  return (
    <Section id="sample" tone="raised">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 id="sample-title" className="text-[clamp(1.875rem,3.2vw+1rem,3rem)] font-bold">
            Ek page aisa dikhta hai
          </h2>
          <p className="mt-4 max-w-xl text-lg text-mist">
            Har situation ek hi pattern follow karti hai, taaki thake hue din mein bhi aap seedha kaam ki line tak
            pahunch jaayein.
          </p>
          <dl className="mt-8 space-y-5">
            {blocks.map((block) => (
              <div key={block.label}>
                <dt className="font-display text-lg font-bold">{block.label}</dt>
                <dd className="text-mist">{block.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="mx-auto w-full max-w-[25rem]">
          <div
            aria-label="Illustrative sample page from the guide"
            role="img"
            className="on-cream aspect-[148/210] -rotate-1 rounded-xl bg-cream p-[7%] shadow-[0_30px_60px_-28px_rgba(0,0,0,0.75)] @container"
          >
            <div className="flex h-full flex-col text-[3.6cqi] leading-normal">
              <div className="flex justify-between text-[3cqi] font-semibold text-ink-soft">
                <span>Situation 1</span>
                <span>{mainProduct.languages[0]} edition</span>
              </div>
              <p className="mt-[5cqi] font-display text-[8.5cqi] leading-none font-extrabold tracking-[-0.03em]">
                “Baad mein karunga”
              </p>
              <p className="mt-[5cqi] font-semibold">Kya ho raha hai</p>
              <p className="text-ink-soft">
                Kaam shuru karna bhaari lag raha hai. Aksar thakaan ya kaam bada dikhne ki wajah se.
              </p>
              <div className="mt-[4cqi] rounded-[3cqi] bg-mint/25 p-[4cqi]">
                <p className="font-semibold text-mint-deep">Kya bolein</p>
                <p className="voice text-[4.4cqi] leading-snug">“Theek hai, 5 minute. Timer tum lagaoge ya main?”</p>
              </div>
              <p className="mt-[4cqi] font-semibold">Kya na bolein</p>
              <p className="text-ink-soft line-through decoration-orange">“Tum kabhi time pe kuch nahi karte.”</p>
              <p className="mt-[4cqi] font-semibold">Kyun kaam karta hai</p>
              <p className="text-ink-soft">Choice milne se bachche ko lagta hai faisla uska hai, aur shuru karna aasaan ho jaata hai.</p>
              <div className="mt-auto flex justify-between border-t border-ink/15 pt-[3cqi] text-[3cqi] text-ink-soft">
                <span>Bina Chillaye Parenting</span>
                <span>4</span>
              </div>
            </div>
          </div>
          <figcaption className="mt-5 text-center text-sm text-mist">
            Illustrative sample. Asli PDF ka design thoda alag ho sakta hai.
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
