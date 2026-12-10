"use client";

import React from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

// Public IDs: they are visible in the page source of any site that uses them
const GTM_ID = "GTM-NQP4KCXD";
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-YN633JDVP2";

// Account pages are never tracked: some of their URLs contain email addresses
const PRIVATE_PATHS = ["/dashboard", "/login", "/register", "/onboarding", "/auth"];

export default function GoogleAnalyticsTag() {
  const pathname = usePathname();
  const isPrivate = PRIVATE_PATHS.some((p) => pathname?.startsWith(p));

  // Google's opt-out flag, for when a visitor moves to a private page after the tag loaded
  if (GA_ID && typeof window !== "undefined") {
    (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = isPrivate;
  }

  if (isPrivate) return null;

  return (
    <>
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />

      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(GA_ID)});`}
          </Script>
        </>
      )}
    </>
  );
}
