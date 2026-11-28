"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DonationSection from "@/components/DonationSection";
import { FaqAccordion } from "@/components/faq-accordion";
import { SITE_METADATA } from "@/data/siteData";

export default function DonatePage() {
  return (
    <main className="min-h-screen bg-[#f9fafb] text-ink">
      <Navbar />

      {/* Simple Editorial Header */}
      <section className="pt-32 sm:pt-36 pb-6 px-4 sm:px-6 bg-[#f9fafb]">
        <div className="max-w-6xl mx-auto border-b border-[#dce2ea] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary mb-2">
            DONATE & SUPPORT
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            Help Keep the Machinery Running
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-slate max-w-2xl">
            Sponsor vehicle hire, a day&apos;s diesel, or volunteer meals. Direct Bank UPI: <strong>{SITE_METADATA.upi.id}</strong> · 100% transparent citizen funding.
          </p>
        </div>
      </section>

      {/* Full Donation Section */}
      <DonationSection showHeader={false} />

      {/* Quarry UI FaqAccordion Component */}
      <section className="py-16 px-4 sm:px-6 bg-[#f9fafb] border-t border-[#dce2ea]">
        <FaqAccordion
          title="Frequently Asked Questions"
          subtitle="Everything you need to know about sponsoring our lake restoration work and tax exemptions"
        />
      </section>

      {/* Wordmark Footer */}
      <Footer />
    </main>
  );
}
