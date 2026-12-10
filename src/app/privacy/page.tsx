import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE_METADATA } from "@/data/siteData";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy | 5Falls Trust",
  description:
    "What information Five Falls Women's Welfare Trust collects on 5falls.org, how it is used, and how to contact us about it.",
});

const SECTIONS: { title: string; text?: string; points?: string[] }[] = [
  {
    title: "Information you give us",
    text: "When you register as a member or volunteer, we collect the details you enter. These can include:",
    points: [
      "Name, email address and phone number",
      "Date of birth, gender and blood group",
      "District, assembly constituency, area and pincode",
      "Organisation, work and past volunteering details",
      "The payment reference you submit for a membership payment",
    ],
  },
  {
    title: "How we use it",
    points: [
      "To create and manage your account",
      "To confirm membership payments",
      "To send you announcements about the Trust's work",
      "To organise volunteers and community activities",
    ],
  },
  {
    title: "Visitor statistics and cookies",
    text: "On our public pages we use Google Analytics and Google Tag Manager to learn how many people visit and which pages they read. These services use cookies. Our sign-in cookies are used only to keep you logged in. You can block or delete cookies in your browser settings.",
  },
  {
    title: "Who can see your information",
    text: "Your details are visible to the Trust's administrators and to team members they have given permission. We do not sell your information. We use service providers to run the website, including Supabase (accounts and database), Cloudflare (hosting) and Google (visitor statistics), who process data for us.",
  },
  {
    title: "Google account data",
    text: "Our administrator dashboard uses the Google Analytics and Google Search Console APIs, with read-only access, to show the Trust statistics about its own website. This access is granted by the Trust's own Google account. It does not read any visitor's or member's Google account, and the data is not shared or sold.",
  },
  {
    title: "Your choices",
    text: "You can ask us to show, correct or delete the information we hold about you by writing to the email address below.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f9fafb] text-ink">
      <Navbar />

      <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 sm:pt-36 pb-20">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-ink-slate">
          {SITE_METADATA.name} · Last updated 10 December 2026
        </p>

        <div className="mt-10 space-y-8 text-sm sm:text-base leading-relaxed text-ink-slate">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-bold text-ink mb-2">{section.title}</h2>
              {section.text && <p>{section.text}</p>}
              {section.points && (
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section>
            <h2 className="text-lg font-bold text-ink mb-2">Contact us</h2>
            <p>
              <a
                href={`mailto:${SITE_METADATA.email}`}
                className="text-primary font-medium hover:underline"
              >
                {SITE_METADATA.email}
              </a>
              <br />
              {SITE_METADATA.address}
            </p>
          </section>
        </div>
      </article>

      <Footer />
    </main>
  );
}
