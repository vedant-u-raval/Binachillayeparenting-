/**
 * The ONLY place product facts live. Every page reads from here.
 * Change a price, title or link once and it updates everywhere.
 */

export type ProductStatus = "live" | "coming-soon";
export type ProductType = "main" | "add-on" | "bundle";

export type Download = {
  /** Stable id used in download links. Never change it after launch. */
  id: string;
  label: string;
  /** File name inside the private-files/ folder (not public/). Also the name the buyer's download gets. */
  file: string;
};

export type ProductFaq = { q: string; a: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Rupees. null for coming-soon products (no price is shown). */
  price: number | null;
  /** Leave undefined. Only fill if a real, honest MRP exists. */
  mrp?: number;
  status: ProductStatus;
  type: ProductType;
  includes: string[];
  format: string;
  pages: string;
  languages: string[];
  coverImage: string;
  downloads: Download[];
  whoFor: string[];
  faqs: ProductFaq[];
  /** Slug shown in the "Frequently bought together" box. */
  pairsWith?: string;
  /**
   * Id of a bundle (see `bundles` below) offered next to this product in its checkout, as a choice between
   * "just this" and "this plus the add-on". Nothing is pre-selected: the buyer starts on the single product.
   */
  bundle?: string;
  /** Short label for this product in the checkout choice, e.g. "Sirf guide". The price is appended automatically. */
  choiceLabel?: string;
  /** Only on bundles: the product ids the bundle contains. */
  bundleOf?: string[];
  /** Subject line for the "Notify me" mailto on coming-soon products. */
  notifySubject?: string;
};

export const products: Product[] = [
  {
    id: "main-mini",
    slug: "homework-bina-ladai",
    name: "Homework Bina Ladai: Mini Edition",
    tagline: "10 roz ki homework situations, aur unme bolne ke exact words.",
    description:
      "Ek chhoti, practical guide jo aap phone pe 20 minute mein padh sakte hain. Har situation ke liye likha hai ki kya hota hai, kya bolna hai, aur kya nahi bolna. Hinglish aur English, dono editions saath mein.",
    price: 99,
    status: "live",
    type: "main",
    includes: [
      "2 PDFs: Hinglish edition (Homework Bina Ladai) + English edition (Homework Without Fights)",
      "10 real homework situations, har ek ke exact words ke saath",
      "5 calm rules jo har din kaam aate hain",
      "7-day starter plan",
      "Homework corner setup guide",
      "Quick one-liners jab time kam ho",
      "1-page cheat sheet (fridge pe lagane ke liye)",
    ],
    format: "PDF, A5 size, phone pe padhne ke liye bana",
    pages: "19 pages each edition",
    languages: ["Hinglish", "English"],
    coverImage: "/images/cover-main.png",
    downloads: [
      // These files live in private-files/ and are only served through /api/download.
      { id: "main-hinglish", label: "Hinglish edition (PDF)", file: "homework-bina-ladai-hinglish.pdf" },
      { id: "main-english", label: "English edition (PDF)", file: "homework-without-fights-english.pdf" },
    ],
    whoFor: [
      "Parents of kids aged 5 to 12",
      "Jinki shaam homework pe behas mein nikal jaati hai",
      "Jo chillana band karna chahte hain par samajh nahi aata ki badle mein kya bolein",
    ],
    faqs: [
      {
        q: "Kitna time lagega padhne mein?",
        a: "Takreeban 20 minute. Aap aaj raat se hi pehli situation try kar sakte hain.",
      },
      {
        q: "Dono editions mein same content hai?",
        a: "Haan. Ek Hinglish mein hai, ek simple English mein. Jo comfortable lage woh padhiye, ya ghar mein dusre parent ko dusri wali de dijiye.",
      },
      {
        q: "Kya ye print ho sakti hai?",
        a: "Haan, A5 size hai, ghar ke printer pe aaram se print ho jaati hai. Par ye phone pe padhne ke liye design ki gayi hai.",
      },
    ],
    pairsWith: "printable-pack",
    bundle: "guide-plus-pack",
    choiceLabel: "Sirf guide",
  },
  {
    id: "printable-pack",
    slug: "printable-pack",
    name: "Homework Printable Pack",
    tagline: "Guide ko roz ki routine mein badalne ke liye 7 printable pages.",
    description:
      "Print karo, deewar ya fridge pe lagao, aur bachche ko khud apni routine track karne do. Guide ke saath sabse achha kaam karta hai, par alag se bhi use ho sakta hai.",
    price: 99,
    status: "live",
    type: "add-on",
    includes: [
      "Daily routine chart",
      "30-star reward tracker",
      "Calm-down cards",
      "Screen-time tracker",
      "School-bag tags",
      "Daily homework list",
      "Cover page",
    ],
    format: "Printable PDF",
    pages: "7 pages",
    languages: ["English", "Hinglish"],
    coverImage: "/images/cover-printables.png",
    downloads: [
      // This file lives in private-files/ and is only served through /api/download.
      { id: "printables", label: "Printable Pack (PDF)", file: "homework-printable-pack.pdf" },
    ],
    whoFor: [
      "Parents jinhe visual routine se madad milti hai",
      "Bachche jo stickers aur stars se motivate hote hain",
      "Ghar pe homework corner set kar rahe parents",
    ],
    faqs: [
      {
        q: "Kaun se size pe print karein?",
        a: "A4 pe print kijiye. Bag tags aur calm-down cards ko print ke baad kaat lijiye.",
      },
      {
        q: "Kya guide ke bina kaam karega?",
        a: "Haan, charts aur trackers apne aap mein samajh aate hain. Par guide ke saath zyada achha kaam karta hai, kyunki usme bataya hai ki inhe kab aur kaise use karein.",
      },
    ],
    pairsWith: "homework-bina-ladai",
  },
  {
    id: "full-edition",
    slug: "full-edition",
    name: "Full Edition: 25 Homework Situations",
    tagline: "Mini Edition ka bada roop, 25 situations ke saath.",
    description:
      "Hum Full Edition pe kaam kar rahe hain, jisme 25 homework situations hongi. Release hone pe sabse pehle jaanne ke liye apna email chhod dijiye.",
    price: null,
    status: "coming-soon",
    type: "main",
    includes: [
      "25 homework situations, exact words ke saath",
      "Mini Edition ki sab cheezein",
      "Hinglish aur English editions",
    ],
    format: "PDF",
    pages: "To be announced",
    languages: ["Hinglish", "English"],
    coverImage: "/images/cover-full.png",
    downloads: [],
    whoFor: [
      "Parents jinhe Mini Edition pasand aayi aur aur situations chahiye",
      "Bade bachchon (10 to 12) ke parents",
    ],
    faqs: [
      {
        q: "Ye kab aayegi?",
        a: "Abhi koi date fix nahi hai. Notify me pe email bhejiye, release hote hi hum aapko bata denge.",
      },
    ],
    notifySubject: "Notify me: Full Edition",
  },

];

const guide = products.find((p) => p.id === "main-mini")!;
const printablePack = products.find((p) => p.id === "printable-pack")!;

/**
 * Bundles are sold only from the checkout dialog. They have no page of their own, so they are kept out of
 * `products` and therefore out of the product lists, the sitemap and the static routes.
 * The price here is the real price charged; the "bachat" shown in checkout is worked out from it.
 */
export const bundles: Product[] = [
  {
    id: "guide-plus-pack",
    slug: "guide-plus-pack",
    name: "Homework Bina Ladai: Mini Edition + Printable Pack",
    tagline: "Guide aur uska Printable Pack, ek saath.",
    description: `${guide.name} aur ${printablePack.name}, ek saath ek price mein.`,
    price: 149,
    status: "live",
    type: "bundle",
    includes: [...guide.includes, ...printablePack.includes],
    format: "PDF",
    pages: `${guide.pages}; ${printablePack.pages}`,
    languages: guide.languages,
    coverImage: guide.coverImage,
    downloads: [...guide.downloads, ...printablePack.downloads],
    whoFor: [],
    faqs: [],
    bundleOf: [guide.id, printablePack.id],
    choiceLabel: "Guide + Printable Pack",
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

/** Looks up a single product or a bundle. Used by checkout, tokens, downloads and emails. */
export const getProductById = (id: string) => products.find((p) => p.id === id) ?? bundles.find((p) => p.id === id);

/** Replaces any bundle id with the products inside it, without duplicates. */
export const expandProductIds = (ids: string[]) => [
  ...new Set(ids.flatMap((id) => getProductById(id)?.bundleOf ?? [id])),
];

/** Rupees saved by buying the bundle instead of its parts. 0 if any part has no price. */
export function bundleSavings(bundle: Product) {
  if (bundle.price === null || !bundle.bundleOf) return 0;
  const parts = bundle.bundleOf.map((id) => getProductById(id)?.price ?? null);
  if (parts.some((price) => price === null)) return 0;
  return Math.max(0, (parts as number[]).reduce((sum, price) => sum + price, 0) - bundle.price);
}

export const mainProduct = products.find((p) => p.slug === "homework-bina-ladai")!;

export const liveProducts = products.filter((p) => p.status === "live");
export const comingSoonProducts = products.filter((p) => p.status === "coming-soon");

export const formatPrice = (price: number | null) =>
  price === null ? "" : `₹${price.toLocaleString("en-IN")}`;