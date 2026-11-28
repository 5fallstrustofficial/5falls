"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { PROGRAMS } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";
import {
  Clock,
  Users,
  Sprout,
  Activity,
  HeartHandshake,
  ShieldCheck,
  Building,
  Award,
  TrendingUp,
  Eye,
  BookOpen,
  Stethoscope,
  HandHeart,
  Coins,
  HeartPulse,
} from "lucide-react";

const PROGRAM_HIGHLIGHT_ICONS: Record<string, React.ComponentType<{ className?: string }>[]> = {
  "water-bodies": [Clock, Users, Sprout],
  "womens-health": [Activity, Stethoscope, HeartHandshake],
  "survivor-support": [HandHeart, ShieldCheck, Building],
  "self-help-groups": [Coins, Award, TrendingUp],
  "free-medical-camps": [Eye, Activity, HeartPulse],
  "education-youth": [Building, BookOpen, Users],
};

const PROGRAM_ILLUSTRATIONS: Record<string, string> = {
  "water-bodies": "/img/programs/water-bodies.jpg",
  "womens-health": "/img/programs/womens-health.jpg",
  "survivor-support": "/img/programs/survivor-support.jpg",
  "self-help-groups": "/img/programs/self-help-groups.jpg",
  "free-medical-camps": "/img/programs/free-medical-camps.jpg",
  "education-youth": "/img/programs/education-youth.jpg",
};

export default function ProgramsSection({ showHeader = true }: { showHeader?: boolean } = {}) {
  const { isTamil } = useLanguage();

  return (
    <section
      id="work"
      className={`${showHeader ? "py-20 border-t border-[#dce2ea]" : "py-8 sm:py-12"} px-4 sm:px-6 bg-[#f9fafb]`}
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        {showHeader && (
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-ink mb-3">
              {isTamil
                ? "மகளிர் முன்னேற்றம் & மக்கள் நல்வாழ்வுப் பணிகள்"
                : "Empowering Women & Rebuilding Communities"}
            </h2>
            <p className="text-ink-slate text-base sm:text-lg">
              {isTamil
                ? "மகளிர் மற்றும் அடித்தட்டு குடும்பங்கள் தங்கள் சொந்தக் காலில் நிற்க உதவும் களப்பணிகளை மேற்கொள்கிறோம்."
                : "We design and carry out grassroots initiatives to help women and underprivileged families stand on their own feet."}
            </p>
          </div>
        )}

        {/* Alternating Text & Editorial Illustration Rows */}
        <div className="divide-y divide-[#dce2ea]">
          {PROGRAMS.map((program, idx) => {
            const highlightIcons = PROGRAM_HIGHLIGHT_ICONS[program.id] || [Activity, Users, Award];
            const textFirst = idx % 2 === 0;
            const imgSrc = PROGRAM_ILLUSTRATIONS[program.id] || "/img/programs/water-bodies.jpg";

            return (
              <motion.article
                key={program.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="py-12 sm:py-16 first:pt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                {/* Text Column */}
                <div
                  className={`lg:col-span-6 space-y-4 ${
                    textFirst ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-medium tracking-wider text-ink-steel">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {program.stats && (
                      <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                        {program.stats}
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl sm:text-4xl font-semibold tracking-tight text-foreground leading-tight">
                    {isTamil && program.tamilTitle ? program.tamilTitle : program.title}
                  </h3>

                  <p className="text-sm sm:text-base text-ink-slate leading-relaxed">
                    {program.description}
                  </p>

                  <div className="space-y-2.5 pt-2">
                    {program.highlights.map((h, i) => {
                      const HighlightIcon = highlightIcons[i] || Activity;
                      return (
                        <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-slate">
                          <HighlightIcon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Editorial Illustration Column */}
                <div
                  className={`lg:col-span-6 ${
                    textFirst ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#dce2ea] bg-white shadow-xs group">
                    <Image
                      src={imgSrc}
                      alt={program.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
