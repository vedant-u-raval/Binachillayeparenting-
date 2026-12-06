export const site = {
  name: "Bina Chillaye Parenting",
  tagline: "Homework ki ladai band. Calm parenting, exact words.",
  description:
    "Homework time pe chillana band karne ke liye practical Hinglish guide. 10 roz ki situations, aur har ek mein bolne ke exact words. Instant PDF download.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  // TODO: set NEXT_PUBLIC_SUPPORT_EMAIL in .env.local
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@example.com",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/[^\d]/g, ""),
  instagramUrl: "https://www.instagram.com/binachillayeparenting/",
  instagramHandle: "@binachillayeparenting",
  refundDays: 7,
  /** Shown in the "Ye guide kaise bani" section. Keep it a number you can stand behind. */
  booksRead: "1000+",
};

export const mailto = (subject: string, body?: string) =>
  `mailto:${site.supportEmail}?subject=${encodeURIComponent(subject)}${
    body ? `&body=${encodeURIComponent(body)}` : ""
  }`;

export const whatsappLink = site.whatsappNumber ? `https://wa.me/${site.whatsappNumber}` : "";
