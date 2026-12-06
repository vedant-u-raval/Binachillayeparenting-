import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { GetDownloadsForm } from "@/components/GetDownloadsForm";
import { pageMetadata } from "@/lib/metadata";
import { mailto, site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Get my downloads",
  description: "Download link kho gaya? Apna email daaliye, hum naya link bhej denge.",
  path: "/get-my-downloads",
  noindex: true,
});

export default function GetMyDownloadsPage() {
  return (
    <Container className="py-14 sm:py-20">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2.25rem,4.5vw+1rem,4rem)] font-extrabold">Download link dobara paayein</h1>
        <p className="mt-5 text-lg text-mist">
          Jis email se payment kiya tha, woh daaliye. Hum aapko ek naya download link email kar denge. Link 7 din tak
          chalega.
        </p>
        <div className="mt-8">
          <GetDownloadsForm />
        </div>
        <p className="mt-10 text-mist">
          Email nahi aaya?{" "}
          <a href={mailto("Download link help")} className="text-cream underline">
            {site.supportEmail}
          </a>{" "}
          pe apni Razorpay payment ID ke saath likhiye.
        </p>
      </div>
    </Container>
  );
}
