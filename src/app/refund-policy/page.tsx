import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { pageMetadata } from "@/lib/metadata";
import { mailto, site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Refund policy",
  description: `${site.refundDays}-day refund policy for ${site.name} digital products.`,
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <PolicyPage
      title="Refund policy"
      intro={`Agar guide aapke kaam ki nahi lagi, to ${site.refundDays} din ke andar refund maang sakte hain.`}
    >
      <h2>{site.refundDays}-day refund</h2>
      <p>
        Kharidne ke {site.refundDays} din ke andar aap kisi bhi product ka refund request kar sakte hain. Lamba
        sawaal-jawaab nahi hoga.
      </p>

      <h2>Refund kaise maangein</h2>
      <ul>
        <li>
          <a href={mailto("Refund request")}>{site.supportEmail}</a> pe email kijiye, subject mein “Refund request”
          likhiye.
        </li>
        <li>Email mein woh email ya phone number likhiye jisse payment kiya tha, aur Razorpay payment ID (receipt mein hoti hai).</li>
        <li>Chahein to ek line mein bataiye ki kya kaam nahi aaya. Ye zaroori nahi hai, par isse hum guide behtar bana paate hain.</li>
      </ul>

      <h2>Refund kab milega</h2>
      <p>
        Request milne ke baad hum kuch working days mein refund process karte hain. Paisa usi payment method mein wapas
        jaata hai jisse payment hua tha. Bank ke hisaab se account mein aane mein 5 se 7 working days lag sakte hain.
      </p>

      <h2>{site.refundDays} din ke baad</h2>
      <p>
        {site.refundDays} din ke baad refund request accept nahi ho paati, kyunki ye digital products hain jo turant
        download ho jaate hain.
      </p>
    </PolicyPage>
  );
}
