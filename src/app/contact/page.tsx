import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { Container } from "@/components/Container";
import { mailto, site, whatsappLink } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `Contact ${site.name} for download help, refunds or questions.`,
  path: "/contact",
});

export default function ContactPage() {
  const channels = [
    {
      icon: Mail,
      title: "Email",
      body: "Download help, refund ya koi bhi sawaal. Payment se juda sawaal ho to Razorpay payment ID zaroor likhiye.",
      href: mailto("Question"),
      cta: site.supportEmail,
    },
    {
      icon: MessageCircle,
      title: "Instagram",
      body: "Roz ke parenting tips ke liye follow kijiye. DM bhi kar sakte hain.",
      href: site.instagramUrl,
      cta: site.instagramHandle,
    },
    ...(whatsappLink
      ? [{ icon: MessageCircle, title: "WhatsApp", body: "Chhote sawaalon ke liye message kijiye.", href: whatsappLink, cta: "WhatsApp pe message" }]
      : []),
  ];

  return (
    <Container className="py-14 sm:py-20">
      <h1 className="text-[clamp(2.25rem,4.5vw+1rem,3.75rem)] font-extrabold">Contact</h1>
      <p className="mt-4 max-w-xl text-lg text-mist">Hum har message padhte hain aur jaldi jawab dene ki koshish karte hain.</p>
      <ul className="mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
        {channels.map(({ icon: Icon, title, body, href, cta }) => (
          <li key={title} className="on-cream flex flex-col rounded-2xl bg-cream p-6">
            <Icon aria-hidden="true" className="size-6" />
            <h2 className="mt-4 text-xl font-bold">{title}</h2>
            <p className="mt-2 text-ink-soft">{body}</p>
            <a href={href} rel="noopener" className="mt-4 inline-flex min-h-11 items-center font-semibold break-all underline">
              {cta}
            </a>
          </li>
        ))}
      </ul>
    </Container>
  );
}
