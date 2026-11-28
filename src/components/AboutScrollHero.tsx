"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

type FloatingPhoto = {
  id: string;
  src: string;
  alt: string;
  /** Position in % relative to the sticky stage (ordered left-to-right for sequential scroll exit) */
  left: string;
  top: string;
  /** Responsive width/aspect classes */
  sizeClass: string;
  zIndex: number;
  introDelay: number;
};

const PHOTOS: FloatingPhoto[] = [
  {
    id: "far-left",
    src: "/img/u-2026-10-15-1.webp",
    alt: "Community lake cleanup volunteers",
    left: "14%",
    top: "76%",
    sizeClass: "w-[22vw] max-w-[130px] aspect-[4/3]",
    zIndex: 12,
    introDelay: 0.45,
  },
  {
    id: "mid-left",
    src: "/img/lake-wide.webp",
    alt: "Restored lake basin",
    left: "21%",
    top: "56%",
    sizeClass: "w-[26vw] max-w-[185px] aspect-[16/10]",
    zIndex: 14,
    introDelay: 0.55,
  },
  {
    id: "center-left",
    src: "/img/pond-cleaned.webp",
    alt: "Desilted village pond",
    left: "34%",
    top: "66%",
    sizeClass: "w-[32vw] max-w-[235px] aspect-[4/3]",
    zIndex: 18,
    introDelay: 0.65,
  },
  {
    id: "center-main",
    src: "/img/u-2026-10-21-minister-1.webp",
    alt: "Five Falls Trust civic collaboration",
    left: "51%",
    top: "48%",
    sizeClass: "w-[46vw] max-w-[360px] aspect-[4/3]",
    zIndex: 24,
    introDelay: 0.35,
  },
  {
    id: "mid-right",
    src: "/img/lake-with-water.webp",
    alt: "Rainwater filling restored Puduthangal Lake",
    left: "70%",
    top: "60%",
    sizeClass: "w-[28vw] max-w-[215px] aspect-[4/3]",
    zIndex: 20,
    introDelay: 0.72,
  },
  {
    id: "upper-right",
    src: "/img/hero-excavator.webp",
    alt: "Excavator desilting lake bed",
    left: "75%",
    top: "27%",
    sizeClass: "w-[20vw] max-w-[135px] aspect-[4/3]",
    zIndex: 15,
    introDelay: 0.8,
  },
  {
    id: "far-right",
    src: "/img/cleared-bank.webp",
    alt: "Cleared lake embankment",
    left: "86%",
    top: "19%",
    sizeClass: "w-[16vw] max-w-[96px] aspect-[4/3]",
    zIndex: 11,
    introDelay: 0.88,
  },
];

function ScrollPhoto({
  photo,
  index,
  total,
  scrollYProgress,
}: {
  photo: FloatingPhoto;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}) {
  // Sequential left-to-right shrink & disappear windows across scrollYProgress [0.03 -> 0.44]
  const step = 0.28 / Math.max(1, total - 1);
  const start = 0.03 + index * step;
  const end = start + 0.13;

  const scale = useTransform(scrollYProgress, [start, end], [1, 0]);
  const opacity = useTransform(scrollYProgress, [start, start + 0.05, end], [1, 0.85, 0]);

  return (
    <div
      style={{
        left: photo.left,
        top: photo.top,
        zIndex: photo.zIndex,
      }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div style={{ scale, opacity }}>
        <div
          style={{
            animation: `about-photo-pop 0.65s cubic-bezier(0.22, 1, 0.36, 1) ${0.28 + index * 0.06}s both`,
          }}
          className={`${photo.sizeClass} overflow-hidden rounded-xl border border-white/70 bg-card shadow-[0_18px_40px_-12px_rgba(15,23,42,0.28)]`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt={photo.alt}
            className="size-full object-cover"
            draggable={false}
          />
        </div>
      </motion.div>
    </div>
  );
}

export default function AboutScrollHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isTamil } = useLanguage();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Hero stays crisp while collage exits, then releases directly into ServicePath
  const heroOpacity = useTransform(scrollYProgress, [0.72, 0.96], [1, 0.2]);

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-[#f9fafb] text-foreground border-b border-border"
      style={{ height: "185svh" }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-4 pt-24 pb-8 sm:px-6 sm:pt-28">
        <style>{`
          @keyframes about-line-in {
            0% { opacity: 0; transform: translateY(80%); }
            100% { opacity: 1; transform: translateY(0%); }
          }
          @keyframes about-fade-up {
            0% { opacity: 0; transform: translateY(16px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          @keyframes about-photo-pop {
            0% { opacity: 0; transform: scale(0.55) translateY(18px); }
            100% { opacity: 1; transform: scale(1) translateY(0); }
          }
          @media (prefers-reduced-motion: reduce) {
            [data-about-anim] { animation: none !important; opacity: 1 !important; transform: none !important; }
          }
        `}</style>
        {/* Subtle theme-matched ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/8 blur-[110px]"
        />

        {/* First Frame: Smooth Staggered Stacked Headline & Short Description */}
        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 flex flex-col items-center text-center"
        >
          <h1 className="font-[family-name:var(--font-anton)] uppercase tracking-[-0.03em] text-foreground leading-[0.9] text-[clamp(2.4rem,9vw,6.2rem)] select-none">
            {(isTamil
              ? [
                  { text: "நீர்நிலை", accent: false },
                  { text: "மகளிர்", accent: true },
                  { text: "நலன்", accent: false },
                  { text: "தழைக்கும்", accent: false },
                ]
              : [
                  { text: "WHERE", accent: false },
                  { text: "REVIVAL", accent: true },
                  { text: "TAKES", accent: false },
                  { text: "ROOT", accent: false },
                ]
            ).map((line, i) => (
              <span key={line.text} className="block overflow-hidden py-[0.04em]">
                <span
                  data-about-anim
                  style={{
                    animation: `about-line-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.07}s both`,
                  }}
                  className={`block ${line.accent ? "italic text-primary" : ""}`}
                >
                  {line.text}
                </span>
              </span>
            ))}
          </h1>

          <div
            data-about-anim
            style={{
              animation: "about-fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.24s both",
            }}
            className="relative z-30 mt-5 flex max-w-xl flex-col items-center sm:mt-6"
          >
            <p className="rounded-2xl bg-[#f9fafb]/85 px-4 py-2 text-xs leading-relaxed text-ink-slate backdrop-blur-sm sm:text-sm">
              {isTamil
                ? "சென்னை கிழக்கு தாம்பரம் சேலையூரில் 25 ஆண்டுகளாக மகளிர் முன்னேற்றம் மற்றும் நீர்நிலைகள் பாதுகாப்பில் செயல்படும் பதிவு பெற்ற அறக்கட்டளை."
                : "For 25 years in Tambaram, Chennai, Five Falls Women's Welfare Trust has empowered women and revived community lakes and ponds."}
            </p>
          </div>
        </motion.div>

        {/* Floating Collage Photos: Pop in after load, shrink & disappear left-to-right on scroll */}
        {PHOTOS.map((photo, index) => (
          <ScrollPhoto
            key={photo.id}
            photo={photo}
            index={index}
            total={PHOTOS.length}
            scrollYProgress={scrollYProgress}
          />
        ))}

      </div>
    </section>
  );
}
