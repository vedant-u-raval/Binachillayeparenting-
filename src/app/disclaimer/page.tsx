import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Disclaimer",
  description: `${site.name} content is educational and not medical or psychological advice.`,
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <PolicyPage title="Disclaimer">
      <h2>Educational content</h2>
      <p>
        {site.name} ke saare guides, printables aur social media posts sirf educational aur general information ke
        liye hain. Inka maksad parents ko roz ki situations mein shaant aur practical tareeke sujhana hai.
      </p>

      <h2>Professional advice nahi</h2>
      <p>
        Ye content medical, psychological, therapeutic ya kisi bhi professional advice ki jagah nahi le sakta. Ye kisi
        condition ko diagnose ya treat nahi karta.
      </p>
      <p>
        Agar aapko apne bachche ke behaviour, learning, emotional health ya physical health ko lekar chinta hai, to
        please kisi qualified doctor, child psychologist ya counsellor se milein.
      </p>

      <h2>Results ki guarantee nahi</h2>
      <p>
        Har bachcha aur har parivaar alag hai. Hum koi specific result guarantee nahi karte. Suggestions ko apni samajh
        aur apne bachche ki zarooraton ke hisaab se use kijiye.
      </p>
    </PolicyPage>
  );
}
