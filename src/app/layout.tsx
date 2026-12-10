import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import SmoothScroll from "@/components/SmoothScroll";
import GoogleAnalyticsTag from "@/components/GoogleAnalyticsTag";
import { SITE_URL } from "@/lib/seo";
import { SITE_METADATA } from "@/data/siteData";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Home page canonical; every other route sets its own
  alternates: { canonical: "/" },
  title: "Five Falls Women's Welfare Trust | Puduthangal Lake, Tambaram",
  description:
    "Five Falls Women's Welfare Trust (5Falls) is restoring Puduthangal Lake on Mudichur Road, Tambaram, Chennai. A dry lake, reshaped to hold rainwater again. Help the work by GPay / UPI.",
  keywords: [
    "5Falls",
    "Puduthangal Lake",
    "Tambaram",
    "Chennai Lake Restoration",
    "Five Falls Women's Welfare Trust",
    "Shanthi S ExNoRa",
    "Tambaram Corporation",
    "Tamil Nadu Volunteers",
    "Mudichur Road",
  ],
  authors: [{ name: "Five Falls Women's Welfare Trust" }],
  openGraph: {
    title: "Five Falls Women's Welfare Trust | Puduthangal Lake, Tambaram",
    description:
      "Bringing Puduthangal Lake back to life. After 15–16 dry years, water has returned to the lake bed. Support the work.",
    url: "https://5falls.org/",
    siteName: "5Falls Trust",
    images: [
      {
        url: "/img/share.jpg",
        width: 1200,
        height: 630,
        alt: "Puduthangal Lake Revival",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/img/share.jpg"] },
  icons: {
    icon: "/img/favicon-32.png",
    apple: "/img/apple-touch-icon.png",
  },
};

// Tells search engines who runs the site
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: SITE_METADATA.name,
  alternateName: [SITE_METADATA.shortName, SITE_METADATA.tamilName],
  url: SITE_URL,
  logo: `${SITE_URL}/img/logo-navy.png`,
  image: `${SITE_URL}/img/share.jpg`,
  email: SITE_METADATA.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "No. 21/A, Eshwari Nagar, Camp Road, Selaiyur",
    addressLocality: "East Tambaram, Chennai",
    addressRegion: "Tamil Nadu",
    postalCode: "600073",
    addressCountry: "IN",
  },
  founder: { "@type": "Person", name: SITE_METADATA.founder.name },
  sameAs: [SITE_METADATA.instagramUrl],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link rel="icon" href="/img/favicon-32.png" sizes="32x32" type="image/png" />
        <link rel="apple-touch-icon" href="/img/apple-touch-icon.png" />
        <meta name="theme-color" content="#2E2980" />
      </head>
      <body className="font-sans bg-[#f9fafb] text-[#000000] min-h-screen selection:bg-[#006aff] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <SmoothScroll />
        <GoogleAnalyticsTag />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
