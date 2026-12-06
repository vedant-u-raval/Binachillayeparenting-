import Image from "next/image";
import type { Product } from "@/data/products";
import { hasPublicFile } from "@/lib/files";
import GlareHover from "./reactbits/GlareHover";

type Props = {
  product: Product;
  sizes: string;
  preload?: boolean;
  intro?: boolean;
  className?: string;
};

export function ProductCover({ product, sizes, preload = false, intro = false, className = "" }: Props) {
  const hasImage = hasPublicFile(product.coverImage);
  return (
    <div className={`aspect-[5/7] ${className}`}>
      <GlareHover
        width="100%"
        height="100%"
        borderRadius="12px"
        glareColor="#fff8ec"
        glareOpacity={0.45}
        glareSize={40}
        intro={intro}
        className="grid! shadow-[0_24px_40px_-20px_rgba(0,0,0,0.65)]"
      >
        <div className="relative size-full overflow-hidden rounded-[inherit]">
          {hasImage ? (
            <Image
              src={product.coverImage}
              alt={`${product.name} cover`}
              fill
              sizes={sizes}
              preload={preload}
              loading={preload ? "eager" : "lazy"}
              className="object-cover"
            />
          ) : (
            <CoverFallback product={product} />
          )}
        </div>
      </GlareHover>
    </div>
  );
}

const palettes: Record<string, string> = {
  main: "bg-cream text-ink",
  "add-on": "bg-mint text-ink",
  soon: "bg-navy-raised text-cream outline-2 -outline-offset-8 outline-dashed outline-mist/50",
};

/** Typographic stand-in until the real cover PNG is dropped into /public/images. */
function CoverFallback({ product }: { product: Product }) {
  const [title, subtitle] = product.name.split(":").map((s) => s.trim());
  const key = product.status === "coming-soon" ? "soon" : product.type;
  return (
    <div
      role="img"
      aria-label={`${product.name} cover`}
      className={`@container flex size-full flex-col justify-between p-[8%] ${palettes[key]}`}
    >
      <p className="font-display text-[5.5cqi] font-semibold tracking-wide uppercase opacity-80">
        Bina Chillaye Parenting
      </p>
      <div>
        <p className="font-display text-[14cqi] leading-[0.95] font-extrabold tracking-[-0.03em] text-balance">
          {title}
        </p>
        {subtitle && <p className="voice mt-[3cqi] text-[7.5cqi] leading-tight">{subtitle}</p>}
      </div>
      <div className="flex items-end justify-between gap-[3cqi]">
        <p className="text-[5.5cqi] font-semibold">
          {product.status === "coming-soon" ? "Coming soon" : product.languages.join(" + ")}
        </p>
        <span
          aria-hidden="true"
          className={`block size-[13cqi] rounded-[4cqi] rounded-bl-none ${key === "main" ? "bg-orange" : key === "add-on" ? "bg-navy" : "bg-orange/80"}`}
        />
      </div>
    </div>
  );
}
