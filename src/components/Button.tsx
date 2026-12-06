import Link from "next/link";

type Variant = "primary" | "secondary" | "secondary-cream";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold leading-tight whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.98]";

export const buttonStyles: Record<Variant, string> = {
  primary: `${base} bg-orange text-navy shadow-[0_6px_18px_-8px_rgba(242,140,40,0.7)] hover:bg-orange-deep`,
  secondary: `${base} border border-mist/40 text-cream hover:border-cream hover:bg-cream/5`,
  "secondary-cream": `${base} border border-ink/25 text-ink hover:border-ink hover:bg-ink/5`,
};

type Props = {
  href: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">;

export function Button({ href, variant = "primary", className = "", children, ...rest }: Props) {
  const classes = `${buttonStyles[variant]} ${className}`;
  const external = /^(https?:|mailto:|tel:)/.test(href);
  if (external || href.startsWith("#")) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}
