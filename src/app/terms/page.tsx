import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms",
  description: `Terms of use for ${site.name} digital products.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PolicyPage title="Terms of use" intro="Simple shabdon mein, hamare products aur website use karne ki shartein.">
      {/* TODO: add your legal/business name and address if you have a registered business. */}
      <p>
        Ye website {site.name} ({site.url}) chalati hai. Website use karke ya koi product kharid kar, aap in terms se
        sehmat hote hain.
      </p>

      <h2>Products</h2>
      <p>
        Hamare saare products digital PDF files hain. Koi physical item ship nahi hota. Payment ke baad aapko download
        page milta hai jahan se aap files download kar sakte hain.
      </p>

      <h2>Payment</h2>
      <p>
        Payments Razorpay ke through hote hain. Hum aapke card ya bank details store nahi karte. Prices Indian Rupees
        (INR) mein hain.
      </p>

      <h2>Aap kya kar sakte hain</h2>
      <ul>
        <li>Files apne aur apne parivaar ke personal use ke liye download, padh aur print kar sakte hain.</li>
        <li>Apne devices pe copies rakh sakte hain.</li>
      </ul>

      <h2>Aap kya nahi kar sakte</h2>
      <ul>
        <li>Files ko aage bechna, share karna, upload karna ya free mein baantna.</li>
        <li>Content ko apne naam se publish karna ya commercial use karna.</li>
      </ul>

      <h2>Educational content</h2>
      <p>
        Hamara content sirf educational hai. Ye medical, psychological ya professional advice nahi hai. Poori baat{" "}
        <Link href="/disclaimer">Disclaimer</Link> page pe hai.
      </p>

      <h2>Refunds</h2>
      <p>
        {site.refundDays}-day refund ki details <Link href="/refund-policy">Refund policy</Link> page pe hain.
      </p>

      <h2>Badlaav</h2>
      <p>Hum in terms ko samay-samay pe update kar sakte hain. Naya version isi page pe milega.</p>

      <h2>Contact</h2>
      <p>
        Koi sawaal ho to <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> pe likhiye.
      </p>
    </PolicyPage>
  );
}
