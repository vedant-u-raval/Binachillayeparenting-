import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description: `How ${site.name} handles your data.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy policy" intro="Hum kam se kam data lete hain, aur use kabhi bechte nahi.">
      <h2>Hum kya collect karte hain</h2>
      <ul>
        <li>
          <strong>Checkout details:</strong> Kharidte waqt aap apna email aur mobile number dete hain. Ye Razorpay ke
          order ke saath save hote hain, taaki payment ho sake, download link bheja ja sake, aur zarurat pe support di
          ja sake.
        </li>
        <li>
          <strong>Payment details:</strong> Payment Razorpay ke secure checkout mein hota hai. Razorpay aapka email,
          phone aur payment details process karta hai. Hamare paas aapka card, UPI ya bank data nahi aata.
        </li>
        <li>
          <strong>Email:</strong> Agar aap hume email karte hain (support, refund, ya “Notify me”), to hum aapka email
          address aur message rakhte hain taaki jawab de sakein.
        </li>
        <li>
          <strong>Ads measurement:</strong> Agar aap consent dete hain, to hum Meta Pixel use karte hain. Ye Meta
          (Facebook/Instagram) ko batata hai ki kisi ad ke baad page dekha gaya, checkout shuru hua ya purchase hua.
          Isse hum samajhte hain ki kaun se ads kaam kar rahe hain. Consent dene par purchase ke baad hum server se bhi
          Meta ko wahi purchase event bhejte hain: order id, amount, product, aapka hashed (SHA-256) email aur phone,
          browser ka Meta cookie id, IP address aur browser ki jaankari.
        </li>
      </ul>

      <h2>Processors</h2>
      <ul>
        <li>
          <strong>Razorpay</strong> (payments).
        </li>
        <li>
          <strong>Resend</strong> (download link emails, agar enabled ho).
        </li>
        <li>
          <strong>Meta Platforms</strong> (Meta Pixel aur server se purchase event, sirf aapke consent ke baad).
        </li>
        <li>
          <strong>Hosting provider</strong> (website chalane ke liye, jaise server logs).
        </li>
      </ul>
      <p>In companies ki apni privacy policies hain jo unke data use pe laagu hoti hain.</p>

      <h2>Hum kya nahi karte</h2>
      <ul>
        <li>Aapka data kisi ko bechte nahi.</li>
        <li>Bina consent ke tracking pixel load nahi karte.</li>
        <li>Website pe koi login ya account nahi hai.</li>
      </ul>

      <h2>Aapki choice</h2>
      <p>
        Consent bar mein “Nahi, shukriya” chuniye to Meta Pixel load nahi hoga, aur aapki purchase ki jaankari Meta ko
        server se bhi nahi bheji jaati. Choice badalni ho to browser ka site
        data clear kijiye, bar dobara dikhega. Apna data delete karwane ke liye{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> pe likhiye.
      </p>
    </PolicyPage>
  );
}
