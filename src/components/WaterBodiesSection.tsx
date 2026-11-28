"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { WATER_BODIES } from "@/data/siteData";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface WaterBodiesSectionProps {
  onOpenDonate: () => void;
  onOpenLightbox: (src: string, alt: string) => void;
  showHeader?: boolean;
}

function WaterBodyRow({
  wb,
  index,
  isTamil,
  onOpenDonate,
  onOpenLightbox,
}: {
  wb: (typeof WATER_BODIES)[number];
  index: number;
  isTamil: boolean;
  onOpenDonate: () => void;
  onOpenLightbox: (src: string, alt: string) => void;
}) {
  const rowRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start end", "end start"],
  });

  // Subtle scroll-linked parallax & gentle zoom on the lake image
  const imgY = useTransform(scrollYProgress, [0, 1], [22, -22]);
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.07, 1, 1.05]);
  const textY = useTransform(scrollYProgress, [0, 0.5, 1], [14, 0, -10]);

  return (
    <motion.article
      ref={rowRef}
      id={wb.id}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="py-12 sm:py-16 first:pt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start scroll-mt-28"
    >
      {/* Left: Large Feature Photo with Scroll Parallax */}
      <div className="lg:col-span-7">
        <button
          type="button"
          onClick={() => onOpenLightbox(wb.image, wb.name)}
          className="relative block w-full aspect-[16/10] overflow-hidden rounded-xl border border-[#dce2ea] bg-white shadow-xs group text-left"
        >
          <motion.div
            style={{ y: imgY, scale: imgScale }}
            className="relative size-full will-change-transform"
          >
            <Image
              src={wb.image}
              alt={wb.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </motion.div>
        </button>
      </div>

      {/* Right: Index, Title, Short Description & Tags with Staggered Scroll Reveals */}
      <motion.div
        style={{ y: textY }}
        className="lg:col-span-5 flex flex-col justify-start space-y-4"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-medium tracking-wider text-ink-steel">
            {String(index + 1).padStart(2, "0")}
          </span>
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="h-[1.5px] w-8 origin-left bg-primary/60"
          />
        </div>

        <motion.h3
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="text-2xl sm:text-4xl font-semibold tracking-tight text-foreground leading-tight"
        >
          {isTamil ? wb.tamilName : wb.name}
        </motion.h3>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="text-sm sm:text-base text-ink-slate leading-relaxed"
        >
          {wb.description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            {wb.status}
          </span>
          <span className="rounded-md bg-[#eef2f6] px-2.5 py-1 text-xs font-medium text-ink-slate">
            {wb.location}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="pt-2"
        >
          <button
            type="button"
            onClick={onOpenDonate}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-primary transition-colors"
          >
            <span>{isTamil ? "இந்த நீர்நிலைக்கு உதவ" : "Help Restore This Lake"}</span>
            <ArrowRight className="w-4 h-4 text-primary transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </motion.div>
      </motion.div>
    </motion.article>
  );
}

export default function WaterBodiesSection({
  onOpenDonate,
  onOpenLightbox,
  showHeader = true,
}: WaterBodiesSectionProps) {
  const { isTamil } = useLanguage();

  return (
    <section
      id="water-bodies"
      className={`${showHeader ? "py-20" : "py-8 sm:py-12"} px-4 sm:px-6 bg-[#f9fafb]`}
    >
      <div className="max-w-6xl mx-auto">
        {showHeader && (
          <div className="mb-12 max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground mb-3">
              {isTamil
                ? "நீர்நிலைகள் மீட்பு பணிகள்"
                : "Water Bodies We Are Bringing Back"}
            </h2>
            <p className="text-ink-slate text-base sm:text-lg">
              {isTamil
                ? "பொதுமக்களோடு இணைந்து வறண்ட ஏரிகள் மற்றும் குளங்களைத் தூர்வாரி, கரைகளில் பனை மரக்கன்றுகளை நட்டு நீர்வளத்தைப் பாதுகாக்கிறோம்."
                : "We clean neglected ponds and lakes with local people, reshape beds to hold monsoonal rain, and plant palm saplings along banks to secure them."}
            </p>
          </div>
        )}

        {/* Stacked Editorial Project Rows (One Below Another) */}
        <div className="divide-y divide-[#dce2ea]">
          {WATER_BODIES.map((wb, index) => (
            <WaterBodyRow
              key={wb.id}
              wb={wb}
              index={index}
              isTamil={isTamil}
              onOpenDonate={onOpenDonate}
              onOpenLightbox={onOpenLightbox}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
