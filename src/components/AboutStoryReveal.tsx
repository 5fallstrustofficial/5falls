"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

export default function AboutStoryReveal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isTamil } = useLanguage();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"],
  });

  // Triangle peeks immediately as section enters after Section 1, rises to center, then fills the whole page
  const shapeY = useTransform(scrollYProgress, [0.08, 0.45, 0.72], ["42vh", "2vh", "0vh"]);
  const shapeScale = useTransform(scrollYProgress, [0.08, 0.45, 0.75], [0.55, 1.15, 4.8]);
  const innerDropOpacity = useTransform(scrollYProgress, [0.42, 0.68], [1, 0]);

  // "How We Started" fades in as the expanded triangle fills the viewport
  const storyOpacity = useTransform(scrollYProgress, [0.62, 0.82], [0, 1]);
  const storyY = useTransform(scrollYProgress, [0.62, 0.82], [32, 0]);

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-[#0f172a] text-background"
      style={{ height: "200svh" }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden px-4 sm:px-6">
        {/* Expanding Triangle / Rounded Diamond */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
        >
          <motion.div style={{ y: shapeY, scale: shapeScale }}>
            <div className="relative size-[min(78vw,34rem)] rotate-45 overflow-hidden rounded-[3.25rem] bg-[#f9fafb] shadow-[0_-20px_70px_rgba(0,106,255,0.22)] sm:rounded-[4.5rem]">
              <motion.div
                style={{ opacity: innerDropOpacity }}
                className="absolute inset-0 bg-gradient-to-br from-[#0f172a]/20 via-sky-tint/55 to-[#f9fafb]"
              >
                <div className="absolute inset-6 rounded-full border border-primary/20 bg-gradient-to-br from-primary/15 via-white/50 to-transparent shadow-inner sm:inset-10" />
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* "How We Started" Revealed on Full Light Canvas */}
        <motion.div
          style={{ opacity: storyOpacity, y: storyY }}
          className="relative z-20 mx-auto max-w-3xl text-center text-ink"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            {isTamil ? "எங்கள் தொடக்கம்" : "How We Started"}
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {isTamil
              ? "சேலையூரில் விதைக்கப்பட்ட ஒரு சிறிய நம்பிக்கை"
              : "A Small Initiative in Selaiyur That Grew Into a Movement"}
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-ink-slate sm:text-lg">
            {isTamil
              ? "2001-ஆம் ஆண்டு தாம்பரம் சேலையூரில் பெண்கள் சுயஉதவி மற்றும் குடும்ப நலனுக்காகத் தொடங்கப்பட்ட எங்கள் பணி, 2018-ல் ஐந்தருவி மகளிர் நல அறக்கட்டளையாக (பதிவு எண்: 87/2018) விரிவடைந்தது."
              : "What began in 2001 as a grassroots women's welfare society in Selaiyur, East Tambaram (Reg. 252/2001) grew in 2018 into Five Falls Women's Welfare Trust (Regd. No. 87/2018)."}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-steel sm:text-base">
            {isTamil
              ? "உள்ளூர் மக்களின் தண்ணீர் பற்றாக்குறையையும் மழைக்கால வெள்ளத்தையும் நேரில் கண்ட பிறகு, அரசின் அனுமதியுடன் வறண்ட ஏரிகள் மற்றும் குளங்களைத் தூர்வாரி மீட்டெடுக்கத் தொடங்கினோம்."
              : "Seeing local families struggle with both monsoon flooding and summer water scarcity, we stepped beyond welfare into ecological restoration — securing statutory clearances to desilt dried lakes and revive neighborhood ponds."}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold">
            <span className="rounded-full border border-border bg-white px-4 py-1.5 text-ink shadow-xs">
              {isTamil ? "2001 · சங்கப் பதிவு 252/2001" : "2001 · Society Reg. 252/2001"}
            </span>
            <span className="rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-primary">
              {isTamil ? "2018 · அறக்கட்டளை பதிவு 87/2018" : "2018 · Trust Regd. 87/2018"}
            </span>
            <span className="rounded-full border border-border bg-white px-4 py-1.5 text-ink shadow-xs">
              {isTamil ? "25+ ஆண்டுகால சமூக சேவை" : "25+ Years of Community Service"}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
