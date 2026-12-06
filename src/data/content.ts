import {
  Backpack,
  BatteryLow,
  CircleHelp,
  Clock,
  Eraser,
  FastForward,
  Flame,
  Footprints,
  Layers,
  Tv,
  type LucideIcon,
} from "lucide-react";
import { formatPrice, mainProduct } from "./products";
import { site } from "@/lib/site";

export const painPoints = [
  "Homework ka naam aate hi “baad mein karunga” shuru ho jaata hai.",
  "Ek page mein ek ghanta nikal jaata hai.",
  "Handwriting ya ek chhoti galti pe aansu aa jaate hain.",
  "Kaam jaldi-jaldi, bina dhyaan ke khatam kar diya jaata hai.",
  "Har paanch minute mein paani, toilet ya pencil ka bahana.",
  "Aur end mein awaaz uth jaati hai, aur sab ka mood kharab.",
];

export type Situation = { icon: LucideIcon; title: string; words: string };

// TODO: match these titles and lines to the final ebook text.
export const situations: Situation[] = [
  { icon: Clock, title: "“Baad mein karunga”", words: "Theek hai, 5 minute. Timer tum lagaoge ya main?" },
  { icon: BatteryLow, title: "School se thak ke aaya hai", words: "Pehle kuch kha lo, thoda khel lo. 4:30 baje table pe milte hain." },
  { icon: CircleHelp, title: "“Mujhe nahi aata”", words: "Pehla sawaal saath mein karte hain. Doosra tum try karna, main yahin hoon." },
  { icon: Eraser, title: "Handwriting pe rona", words: "Pehle poora likh lo. Sundar baad mein banayenge, galti chalegi." },
  { icon: FastForward, title: "Jaldi-jaldi khatam karna", words: "Ho gaya? Badhiya. Ab sirf pehli line mere saath padh ke dekhte hain." },
  { icon: Footprints, title: "Baar-baar uthna", words: "Paani aur pencil yahin rakh lete hain. Ab 10 minute, phir break." },
  { icon: Tv, title: "TV ya phone ki zid", words: "TV homework ke baad. Abhi bas ye ek page, phir tum choose karna." },
  { icon: Backpack, title: "Raat ko yaad aaya homework", words: "Abhi jitna ho sakta hai, utna karte hain. Kal se bag 5 baje saath mein dekhenge." },
  { icon: Layers, title: "Bada project, bada darr", words: "Isko teen chhote hisson mein baant lete hain. Aaj sirf pehla." },
  { icon: Flame, title: "Gusse mein pencil phenkna", words: "Gussa aana theek hai, phenkna nahi. Pehle 5 lambi saans, phir baat." },
];

export const steps = [
  {
    title: "Pay karein",
    body: "UPI, card ya netbanking se, Razorpay ke secure checkout mein.",
  },
  {
    title: "Turant download",
    body: "Payment ke baad seedha download page khulta hai. PDF phone mein save kar lijiye.",
  },
  {
    title: "Aaj raat try karein",
    body: "Ek situation chuniye, uske exact words bolkar dekhiye. Bas itna hi.",
  },
];

export const forYou = [
  "Aapka bachcha 5 se 12 saal ka hai",
  "Homework time roz behas ya rone mein badal jaata hai",
  "Aap chillana band karna chahte hain, par samajh nahi aata badle mein kya bolein",
  "Aapko lambi theory nahi, seedhe kaam aane wale words chahiye",
];

export const notForYou = [
  "Agar aap kisi learning difficulty ya emotional concern ke liye professional madad dhoondh rahe hain. Uske liye doctor ya counsellor se baat kijiye.",
  "Agar aapko tuition ya subject padhane ka material chahiye",
  "Agar aap ek raat mein jaadu jaisa badlaav expect kar rahe hain. Ye roz ki chhoti practice hai.",
];

export const homeFaqs = [
  {
    q: "Ye Hindi mein hai ya English mein?",
    a: `Dono. Aapko ${mainProduct.languages.join(" aur ")}, do alag PDFs milti hain. Hinglish matlab Hindi, English letters mein likhi hui.`,
  },
  {
    q: "Kis umar ke bachchon ke liye hai?",
    a: "5 se 12 saal ke bachchon ke parents ke liye. Situations aur words isi umar ko dhyaan mein rakh kar likhe gaye hain.",
  },
  {
    q: "Kya ye therapy ya doctor ki jagah le sakti hai?",
    a: "Nahi. Ye ek educational parenting guide hai, medical ya psychological advice nahi. Agar aapko apne bachche ke behaviour, learning ya health ko lekar chinta hai, to please kisi qualified doctor ya counsellor se milein.",
  },
  {
    q: "File kaise milegi?",
    a: `Payment hote hi aap download page pe pahunch jaate hain, wahan se PDF download kar lijiye. Link kho jaaye to "Get my downloads" page pe apna email daaliye, naya link aa jaayega. Koi dikkat ho to ${site.supportEmail} pe payment ki details ke saath email kijiye, hum file bhej denge.`,
  },
  {
    q: "Refund policy kya hai?",
    a: `${site.refundDays} din ke andar email karke refund maang sakte hain, koi lamba sawaal-jawaab nahi. Poori details Refund Policy page pe hain.`,
  },
  {
    q: "Kya ye mere bachche pe kaam karegi?",
    a: `Har bachcha alag hai, isliye hum koi guarantee nahi dete. Guide ka maksad hai aapko roz ki situations mein shaant aur saaf words dena, jo bahut se parents ke liye shuruat aasaan banate hain. ${formatPrice(mainProduct.price)} mein try kijiye, aur pasand na aaye to refund policy hai.`,
  },
];
