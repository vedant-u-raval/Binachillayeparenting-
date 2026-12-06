import Link from "next/link";
import { Download } from "lucide-react";
import { expandProductIds, getProduct, getProductById, type Product } from "@/data/products";
import { hasPrivateFile } from "@/lib/server/private-files";
import type { DownloadToken } from "@/lib/server/token";
import { mailto, site } from "@/lib/site";
import { BuyButton } from "./BuyButton";
import { Container } from "./Container";
import { PriceTag } from "./PriceTag";
import { ProductCover } from "./ProductCover";
import { PurchaseEvent } from "./PurchaseEvent";
import ClickSpark from "./reactbits/ClickSpark";

const quickStart: Record<string, { time: string; text: string }[]> = {
  "homework-bina-ladai": [
    { time: "1 min", text: "Hinglish ya English, jo edition comfortable lage woh kholiye." },
    { time: "3 min", text: "Shuru ke 5 calm rules padhiye. Poori guide inhi pe tiki hai." },
    { time: "3 min", text: "Aaj ki sabse badi dikkat wali situation dhoondhiye aur use padhiye." },
    { time: "2 min", text: "Us situation ke exact words ek baar zor se bolkar practice kijiye." },
    { time: "1 min", text: "Cheat sheet ka screenshot le lijiye, homework time pe kaam aayega." },
  ],
  "printable-pack": [
    { time: "3 min", text: "Saare pages A4 pe print kijiye." },
    { time: "3 min", text: "Bag tags aur calm-down cards kaat lijiye." },
    { time: "2 min", text: "Routine chart bachche ki aankh ki height pe lagaiye." },
    { time: "2 min", text: "Aaj se 30-star tracker shuru kijiye, pehla star aaj hi." },
  ],
};

export function ThankYouView({ token, rawToken }: { token: DownloadToken; rawToken: string }) {
  // A bundle is shown as the products inside it, so buyers see each guide, its files and its quick start.
  const ownedIds = expandProductIds(token.productIds);
  const products = ownedIds.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p));
  const upsell = products
    .filter((p) => p.type === "main" && p.pairsWith)
    .map((p) => getProduct(p.pairsWith!))
    .find((p): p is Product => Boolean(p) && p!.status === "live" && !ownedIds.includes(p!.id));
  const guides = products.filter((p) => quickStart[p.slug]);

  return (
    <Container className="py-14 sm:py-20">
      <div className="max-w-3xl">
        <h1 className="text-[clamp(2.25rem,4.5vw+1rem,4rem)] font-extrabold">
          Shukriya! <span className="text-orange">Aapki files taiyaar hain.</span>
        </h1>
        <p className="mt-4 text-lg text-mist">
          {products.map((p) => p.name).join(" + ")}. Neeche diye buttons se download kijiye aur phone mein save kar
          lijiye. Ye page 7 din tak kaam karega.
        </p>

        <section aria-labelledby="downloads" className="on-cream mt-10 rounded-2xl bg-cream p-6 sm:p-8">
          <h2 id="downloads" className="text-2xl font-bold">
            Downloads
          </h2>
          {products.map((product) => (
            <div key={product.id} className="mt-5">
              {products.length > 1 && <h3 className="mb-3 text-lg font-bold">{product.name}</h3>}
              <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {product.downloads.map((file) => (
                  <li key={file.id}>
                    <DownloadButton
                      label={file.label}
                      href={`/api/download?t=${encodeURIComponent(rawToken)}&file=${file.id}`}
                      ready={hasPrivateFile(file.file)}
                      fileName={file.file}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="mt-5 text-sm text-ink-soft">
            iPhone pe: PDF khulne ke baad Share dabaiye, phir “Save to Files” ya “Books”.
          </p>
        </section>

        {guides.length > 0 && (
          <section aria-labelledby="quick-start" className="mt-14">
            <h2 id="quick-start" className="text-2xl font-bold sm:text-3xl">
              10 minute mein shuru kaise karein
            </h2>
            {guides.map((product) => (
              <div key={product.id} className="mt-6">
                {guides.length > 1 && <h3 className="mb-2 text-lg font-bold text-mist">{product.name}</h3>}
                <ol className="border-t border-navy-line">
                  {quickStart[product.slug].map((step) => (
                    <li key={step.text} className="flex gap-4 border-b border-navy-line py-4 text-lg">
                      <span className="w-16 shrink-0 pt-0.5 text-sm font-semibold text-orange tabular-nums">{step.time}</span>
                      <span>{step.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
        )}

        {upsell && <Upsell product={upsell} />}

        <p className="mt-14 text-mist">
          Download mein dikkat?{" "}
          <a href={mailto("Download help")} className="text-cream underline">
            {site.supportEmail}
          </a>{" "}
          pe apni payment ID ke saath email kijiye, hum file bhej denge.
        </p>
      </div>
      {token.kind === "purchase" && token.amount !== undefined && (
        <PurchaseEvent orderId={token.orderId} amountPaise={token.amount} productIds={token.productIds} />
      )}
    </Container>
  );
}

export function InvalidLink() {
  return (
    <Container className="py-14 sm:py-20">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2.25rem,4.5vw+1rem,4rem)] font-extrabold">Ye link ab kaam nahi kar raha</h1>
        <p className="mt-5 text-lg text-mist">
          Download links 7 din tak chalte hain, ya ho sakta hai link poora copy nahi hua. Aapki purchase safe hai.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/get-my-downloads"
            className="inline-flex min-h-12 items-center rounded-full bg-orange px-6 font-semibold text-navy transition-colors hover:bg-orange-deep"
          >
            Naya link email pe paayein
          </Link>
        </div>
        <p className="mt-8 text-mist">
          Ya{" "}
          <a href={mailto("Download link help")} className="text-cream underline">
            {site.supportEmail}
          </a>{" "}
          pe apni payment ID ke saath email kijiye, hum files bhej denge.
        </p>
      </div>
    </Container>
  );
}

function DownloadButton({ label, href, ready, fileName }: { label: string; href: string; ready: boolean; fileName: string }) {
  if (!ready) {
    return (
      <span className="inline-flex min-h-12 flex-col justify-center rounded-2xl border-2 border-dashed border-ink/30 px-5 py-2 text-ink-soft">
        <span className="font-semibold text-ink">{label}</span>
        <span className="text-sm">TODO: add private-files/{fileName}</span>
      </span>
    );
  }
  return (
    <ClickSpark sparkColor={["#f28c28", "#16664f", "#0b1b3a"]} sparkRadius={34} sparkCount={10} className="inline-block! w-auto!">
      <a
        href={href}
        download
        rel="nofollow"
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-orange px-6 font-semibold text-navy transition-colors hover:bg-orange-deep"
      >
        <Download aria-hidden="true" className="size-5" />
        {label}
      </a>
    </ClickSpark>
  );
}

function Upsell({ product }: { product: Product }) {
  return (
    <section aria-labelledby="upsell" className="mt-14 rounded-2xl border border-navy-line bg-navy-raised p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row">
        <Link href={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true" className="w-28 shrink-0">
          <ProductCover product={product} sizes="112px" />
        </Link>
        <div>
          <h2 id="upsell" className="text-2xl font-bold">
            Routine ko deewar pe le aaiye
          </h2>
          <p className="mt-2 text-mist">
            {product.name}: {product.includes.slice(0, 4).join(", ").toLowerCase()} aur bhi. Guide ke saath print
            karke use kijiye.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <PriceTag product={product} />
            <BuyButton slug={product.slug} label="Printable Pack lein" />
            <Link href={`/products/${product.slug}`} className="inline-flex min-h-11 items-center text-cream underline">
              Details dekhein
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
