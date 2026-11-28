"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { SITE_METADATA } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";

export default function AboutSection({ showHeader = true }: { showHeader?: boolean } = {}) {
  const { isTamil } = useLanguage();

  const pillars = [
    {
      title: isTamil ? "தலைமை & அனுபவம்" : "Leadership & Legacy",
      desc: isTamil
        ? `${SITE_METADATA.founder.tamilName} · நிறுவனர் & செயலாளர். எக்ஸ்னோராவுடன் 30+ ஆண்டுகால சுற்றுச்சூழல் களப்பணி.`
        : `${SITE_METADATA.founder.name}, Founder & Secretary, brings 30+ years of ExNoRa International field leadership.`,
    },
    {
      title: isTamil ? "அரசு அனுமதிகள்" : "Statutory Approvals",
      desc: isTamil
        ? "நீர்வளத் துறை (WRD NOC) மற்றும் தாம்பரம் மாநகராட்சி மண்டலம் 4 ஒருங்கிணைப்புடன் சட்டப்பூர்வ பணிகள்."
        : "Full WRD NOC clearances, Tambaram City Municipal Corp Zone 4 support, and 80G trust compliance.",
    },
    {
      title: isTamil ? "மகளிர் & சமூகம்" : "Community & SHGs",
      desc: isTamil
        ? "மகளிர் சுயஉதவி குழுக்கள், இளைஞர் தன்னார்வலர்கள் மற்றும் சிறுதொழில் முயற்சிகள்."
        : "Women's self-help groups, youth mobilization, micro-credit enterprises, and lake-bank celebrations.",
    },
    {
      title: isTamil ? "மீட்பு தாக்கம்" : "Restoration Impact",
      desc: isTamil
        ? "புதுத்தாங்கல் ஏரி தூர்வாரப்பட்டு 20,000+ குடும்பங்களுக்கு மழைநீர் சேமிப்பு மற்றும் வெள்ளப் பாதுகாப்பு."
        : "Reviving Puduthangal Lake and neighborhood ponds through desilting to protect 20,000+ families.",
    },
  ];

  return (
    <section
      id="about"
      className={`${showHeader ? "py-20" : "pt-10 pb-20"} px-4 sm:px-6 bg-[#f9fafb] border-t border-[#dce2ea]`}
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Heading */}
        {showHeader && (
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-ink mb-3">
              {isTamil
                ? "ஐந்தருவி மகளிர் நல அறக்கட்டளை"
                : "A Women's Trust, Working for Our Water"}
            </h2>
            <p className="text-ink-slate text-base sm:text-lg">
              {isTamil
                ? "ஐந்தருவி மகளிர் நல அறக்கட்டளை (பதிவு எண்: 87/2018) சென்னை கிழக்கு தாம்பரம் சேலையூரில் இயங்கும் ஒரு பதிவு பெற்ற அறக்கட்டளையாகும்."
                : "Five Falls Women's Welfare Trust is a registered trust (Regd. No. 87/2018) based in Selaiyur, East Tambaram, Chennai."}
            </p>
          </div>
        )}

        {/* Minimal Editorial Leadership & Pillars with Micro-Animations */}
        <div className="py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
            {/* Left Statement Column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-4"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-steel">
                {isTamil ? "அடித்தள தலைமை" : "GRASSROOTS LEADERSHIP"}
              </p>
              <h3 className="text-[clamp(1.65rem,3vw,2.55rem)] font-medium leading-[1.14] tracking-[-0.025em] text-foreground">
                {isTamil
                  ? `${SITE_METADATA.founder.tamilName} தலைமையில் 30+ ஆண்டுகால சுற்றுச்சூழல் அனுபவத்துடன், மகளிர் சுயஉதவி குழுக்கள் மற்றும் தன்னார்வலர்கள் இணைந்து நீர்நிலைகளை மீட்டெடுக்கின்றனர்.`
                  : `Led by ${SITE_METADATA.founder.name} with 30+ years in ExNoRa International, our women's self-help groups unite volunteers and civic bodies to revive dried lakes.`}
              </h3>
            </motion.div>

            {/* Center Diamond Accent with Subtle Breathing Pulse */}
            <div className="hidden lg:flex lg:col-span-1 items-center justify-center self-center">
              <motion.span
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                animate={{ rotate: [45, 135, 45], scale: [1, 1.18, 1] }}
                transition={{
                  rotate: { duration: 7, repeat: Infinity, ease: "easeInOut" },
                  scale: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
                }}
                className="size-2.5 bg-primary"
              />
            </div>

            {/* Right 4-Row Editorial List + CTA */}
            <div className="lg:col-span-5">
              <div className="divide-y divide-[#dce2ea] border-y border-[#dce2ea]">
                {pillars.map((item, i) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: i * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative grid grid-cols-1 sm:grid-cols-[1fr_1.2fr] gap-3 sm:gap-6 py-5 items-center"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                    <h4 className="text-xl sm:text-2xl font-semibold tracking-tight leading-tight text-foreground transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-primary">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-ink-slate leading-relaxed transition-colors duration-300 group-hover:text-foreground">
                      {item.desc}
                    </p>
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.3 }}
                className="mt-8"
              >
                <Link
                  href="/water-bodies"
                  className="group inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                >
                  <span>{isTamil ? "அனைத்து திட்டங்களையும் பார்க்க" : "View all Projects"}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
