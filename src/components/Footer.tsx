import Link from "next/link";
import { site, whatsappLink } from "@/lib/site";
import { Container } from "./Container";
import { Logo } from "./Logo";

const groups = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All products" },
      { href: "/products/homework-bina-ladai", label: "Homework Bina Ladai" },
      { href: "/products/printable-pack", label: "Printable Pack" },
      { href: "/get-my-downloads", label: "Get my downloads" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/refund-policy", label: "Refund policy" },
      { href: "/privacy", label: "Privacy" },
      { href: "/disclaimer", label: "Disclaimer" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-navy-line bg-navy pt-14 pb-24 md:pb-12">
      <Container>
        <div className="grid gap-10 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-mist">{site.tagline}</p>
            <ul className="mt-5 space-y-1 text-[0.95rem]">
              <li>
                <a href={`mailto:${site.supportEmail}`} className="inline-flex min-h-11 items-center text-cream underline">
                  {site.supportEmail}
                </a>
              </li>
              <li>
                <a href={site.instagramUrl} className="inline-flex min-h-11 items-center text-cream underline" rel="noopener">
                  Instagram {site.instagramHandle}
                </a>
              </li>
              {whatsappLink && (
                <li>
                  <a href={whatsappLink} className="inline-flex min-h-11 items-center text-cream underline" rel="noopener">
                    WhatsApp
                  </a>
                </li>
              )}
            </ul>
          </div>
          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="font-sans text-sm font-semibold tracking-wide text-mist">{group.title}</h2>
              <ul className="mt-3 space-y-0.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-flex min-h-11 items-center text-cream hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-12 max-w-3xl border-t border-navy-line pt-6 text-sm text-mist">
          Ye website aur iske products sirf educational parenting content hain. Ye medical, psychological ya kisi
          professional advice ki jagah nahi le sakte. Har bachcha alag hai, aur results ki koi guarantee nahi hai.
        </p>
        <p className="mt-3 text-sm text-mist">© {site.name}</p>
      </Container>
    </footer>
  );
}
