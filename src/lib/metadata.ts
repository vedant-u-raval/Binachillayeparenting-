import type { Metadata } from "next";
import { hasPublicFile } from "./files";
import { site } from "./site";

/** Uses public/images/og.png when present, otherwise the generated /share-image placeholder. */
export const ogImage = hasPublicFile("/images/og.png") ? "/images/og.png" : "/share-image";

export function pageMetadata({
  title,
  description = site.description,
  path,
  noindex = false,
}: {
  title?: string;
  description?: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name}: Homework bina chillaye`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_IN",
      url: path,
      title: fullTitle,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: site.tagline }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
    ...(noindex && { robots: { index: false, follow: false } }),
  };
}
