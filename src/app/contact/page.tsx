"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactSection from "@/components/ContactSection";
import { SITE_METADATA } from "@/data/siteData";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#f9fafb] text-ink">
      <Navbar />

      {/* Simple Editorial Header */}
      <section className="pt-32 sm:pt-36 pb-6 px-4 sm:px-6 bg-[#f9fafb]">
        <div className="max-w-6xl mx-auto border-b border-[#dce2ea] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary mb-2">
            CONTACT & VOLUNTEER
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            Connect With Our Team
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-slate max-w-2xl">
            Reach out about weekend clean-ups, sponsoring machinery, or community partnerships · {SITE_METADATA.email}
          </p>
        </div>
      </section>

      {/* Contact Section Component */}
      <ContactSection showHeader={false} />

      <Footer />
    </main>
  );
}
