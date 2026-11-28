"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProgramsSection from "@/components/ProgramsSection";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const COMPLETED = [
  {
    title: "Namma Clean Chennai",
    detail: "Citywide cleanliness drives and waste segregation education.",
  },
  {
    title: "Model Government Schools",
    detail: "Facility upgrades and learning materials across suburban Chennai.",
  },
  {
    title: "Multi-District Medical Camps",
    detail: "2,000+ people screened and 350+ free cataract/retinal surgeries with Sri Ramachandra Medical College.",
  },
  {
    title: "Rajiv Gandhi Hospital (STOP CORONA)",
    detail: "Pandemic response with TN Govt, masks, nutrition kits, and isolation ward assistance.",
  },
];

const ONGOING = [
  {
    title: "Water Bodies Revival",
    detail: "Desilting Puduthangal Lake & 30 village ponds with palm tree plantations.",
  },
  {
    title: "Developing Women's SHGs",
    detail: "Expanding micro-enterprise and bank credit access for homemakers.",
  },
  {
    title: "Umaiyaal's Guidance for Education",
    detail: "Evening tutoring and life mentorship for homeless children.",
  },
  {
    title: "Triplicane Govt Higher Secondary School",
    detail: "Constructing hygienic bathroom facilities for schoolchildren.",
  },
];

export default function OurWorkPage() {
  const { isTamil } = useLanguage();

  return (
    <main className="min-h-screen bg-[#f9fafb] text-ink">
      <Navbar />

      {/* Simple Editorial Header */}
      <section className="pt-32 sm:pt-36 pb-6 px-4 sm:px-6 bg-[#f9fafb]">
        <div className="max-w-6xl mx-auto border-b border-[#dce2ea] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary mb-2">
            {isTamil ? "எங்கள் பணிகள்" : "OUR WORK"}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            {isTamil ? "மகளிர் மேம்பாடு & மக்கள் நலப்பணிகள்" : "Empowering Women & Rebuilding Communities"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-slate max-w-2xl">
            {isTamil
              ? "பெண்கள் நலன், சுயஉதவி குழுக்கள், இலவச மருத்துவ முகாம்கள் மற்றும் கல்வி வழிகாட்டல்."
              : "Women's health education, survivor rehabilitation, self-help micro-enterprises, free medical camps, and youth education."}
          </p>
        </div>
      </section>

      {/* Programs Grid */}
      <ProgramsSection showHeader={false} />

      {/* Track Record & Completed Initiatives (Editorial Split) */}
      <section className="py-16 px-4 sm:px-6 bg-[#f9fafb] border-t border-[#dce2ea]">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                {isTamil ? "களத் தாக்கம்" : "TRACK RECORD"}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {isTamil ? "முடிக்கப்பட்ட மற்றும் நடந்துவரும் பணிகள்" : "Completed & Ongoing Initiatives"}
              </h2>
              <p className="text-sm text-ink-slate leading-relaxed">
                Consistent civic impact across Chennai, Chengalpattu, and Thiruvallur.
              </p>
              <div className="pt-2">
                <Link
                  href="/donate"
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-primary transition-colors"
                >
                  <span>{isTamil ? "பணிகளுக்கு உதவ" : "Support Our Programs"}</span>
                  <ArrowRight className="w-4 h-4 text-primary transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-steel pb-3 border-b border-[#dce2ea]">
                  Completed Projects
                </h3>
                <div className="divide-y divide-[#dce2ea]">
                  {COMPLETED.map((item) => (
                    <div key={item.title} className="py-4">
                      <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
                      <p className="mt-1 text-xs sm:text-sm text-ink-slate leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary pb-3 border-b border-[#dce2ea]">
                  Under Way (2026)
                </h3>
                <div className="divide-y divide-[#dce2ea]">
                  {ONGOING.map((item) => (
                    <div key={item.title} className="py-4">
                      <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
                      <p className="mt-1 text-xs sm:text-sm text-ink-slate leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
