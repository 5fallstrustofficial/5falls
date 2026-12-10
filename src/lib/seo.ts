import type { Metadata } from "next";

export const SITE_URL = "https://5falls.org";
const SITE_NAME = "5Falls Trust";

/** Title, description, canonical link and share preview for one public page. */
export function pageMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Metadata {
  const image = { url: "/img/share.jpg", alt: "Puduthangal Lake Revival" };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      images: [image],
      locale: "en_IN",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/** For sign-in and account pages that should stay out of search results. */
export function privateMetadata(title: string): Metadata {
  return {
    title: `${title} | ${SITE_NAME}`,
    robots: { index: false, follow: false },
    alternates: { canonical: null },
  };
}
