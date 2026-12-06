import Link from "next/link";
import { formatPrice, mainProduct } from "@/data/products";
import { BuyButton } from "./BuyButton";
import { Logo } from "./Logo";

const nav = [
  { href: "/products", label: "Products" },
  { href: "/#faq", label: "FAQ" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-navy-line/70 bg-navy/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-3 min-[400px]:px-4 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-0.5 sm:gap-3">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-11 items-center rounded-lg px-1 text-[0.875rem] font-medium min-[400px]:px-1.5 min-[400px]:text-[0.9rem] text-mist transition-colors hover:text-cream sm:px-2 sm:text-[0.95rem]"
            >
              {item.label}
            </Link>
          ))}
          <BuyButton
            slug={mainProduct.slug}
            label={`Get the guide ${formatPrice(mainProduct.price)}`}
            className="ml-1 min-h-11! px-5! text-[0.95rem]! max-sm:hidden"
          />
          <BuyButton
            slug={mainProduct.slug}
            label={`Guide ${formatPrice(mainProduct.price)}`}
            className="ml-1 min-h-11! px-3! text-[0.875rem]! min-[400px]:px-4! sm:hidden"
          />
        </nav>
      </div>
    </header>
  );
}
