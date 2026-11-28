"use client";

import React from "react";
import { Users, Award, HeartPulse, ShieldCheck, Waves, Sprout } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AboutScrollHero from "@/components/AboutScrollHero";
import { ServicePath, type PathService } from "@/components/service-path";
import AboutSection from "@/components/AboutSection";
import TeamSection from "@/components/TeamSection";
import { useLanguage } from "@/context/LanguageContext";

export default function AboutPage() {
  const { isTamil } = useLanguage();

  const journeyServices: PathService[] = [
    {
      words: isTamil ? ["2001", "சேலையூர்"] : ["2001", "Selaiyur"],
      icon: <Users />,
      body: isTamil
        ? "கிழக்கு தாம்பரம் சேலையூரில் ஐந்து பெண்கள் இணைந்து ஐந்தருவி மகளிர் நல சங்கத்தை (பதிவு 252/2001) தொடங்கினர்."
        : "Five homemakers in East Tambaram founded Five Falls Women's Welfare Society (Reg. 252/2001) to uplift local families.",
      tags: ["Reg. 252/2001", isTamil ? "மகளிர் குழு" : "Women's SHGs"],
    },
    {
      words: isTamil ? ["2018", "அறக்கட்டளை"] : ["2018", "The Trust"],
      icon: <Award />,
      body: isTamil
        ? "ஐந்தருவி மகளிர் நல அறக்கட்டளையாக (பதிவு 87/2018) விரிவடைந்து 80G வரி விலக்கு அங்கீகாரம் பெற்றது."
        : "Upgraded into Five Falls Women's Welfare Trust (Regd. No. 87/2018) with 80G tax-exempt status for public donations.",
      tags: ["Regd. 87/2018", "80G Exempt"],
    },
    {
      words: isTamil ? ["மகளிர்", "நலன்"] : ["Women's", "Welfare"],
      icon: <HeartPulse />,
      body: isTamil
        ? "பெண்கள் சுகாதாரம், பாதிக்கப்பட்டோருக்கு மறுவாழ்வு, சுயதொழில் கடன் மற்றும் இலவச மருத்துவ முகாம்கள்."
        : "Driving menstrual health drives, survivor rehabilitation, micro-credit enterprises, and free medical camps.",
      tags: ["5,000+ Women", isTamil ? "மருத்துவம்" : "Healthcare"],
    },
    {
      words: isTamil ? ["அரசு", "அனுமதி"] : ["Statutory", "Approvals"],
      icon: <ShieldCheck />,
      body: isTamil
        ? "நீர்வளத் துறை (WRD NOC) மற்றும் தாம்பரம் மாநகராட்சி மண்டலம் 4 ஒருங்கிணைப்புடன் சட்டப்பூர்வ நீர்நிலை மீட்பு."
        : "Secured WRD NOC clearances and Zone 4 Tambaram Corporation coordination for lawful lake desilting.",
      tags: ["WRD NOC", "TCMC Zone 4"],
    },
    {
      words: isTamil ? ["புதுத்தாங்கல்", "மீட்பு"] : ["Puduthangal", "Revival"],
      icon: <Waves />,
      body: isTamil
        ? "15 ஆண்டுகளாக வறண்டிருந்த புதுத்தாங்கல் ஏரியைத் தூர்வாரி, கரைகளில் பனை மரக்கன்றுகளை நட்டு மழைநீர் சேமிப்பு."
        : "Desilted a 15-year dry lake bed, reshaped bunds, and planted palm saplings to store monsoon rainwater.",
      tags: ["20,000+ Families", isTamil ? "வெள்ளப் பாதுகாப்பு" : "Flood Shield"],
    },
    {
      words: isTamil ? ["30+ குளங்கள்", "இலக்கு"] : ["30+ Ponds", "Ahead"],
      icon: <Sprout />,
      body: isTamil
        ? "திண்டிவனம் துலுக்கன்குளம், படூர் குளம் மற்றும் 18+ கிராமப்புற நீர்நிலைகளை மீட்டெடுக்கும் பணி."
        : "Expanding ecological restoration to Thulukankulam Pond, Padur Kulam, and 18+ village ponds across Tamil Nadu.",
      tags: ["Tindivanam", "Kanchipuram"],
    },
  ];

  return (
    <main className="min-h-screen bg-[#f9fafb] text-ink">
      <Navbar />

      {/* Scroll-driven Collage Hero -> Diagonal Wipe */}
      <AboutScrollHero />

      {/* Winding Scroll Path: How We Started & What We Do */}
      <ServicePath
        services={journeyServices}
        eyebrow={isTamil ? "எங்கள் தொடக்கம் · 2001–2026" : "How We Started · 2001–2026"}
        title={isTamil ? ["சேலையூரில்", "தொடங்கிய பயணம்"] : ["From Selaiyur", "To Chennai"]}
        lead={
          isTamil
            ? "2001-ல் மகளிர் சுயஉதவியாகத் தொடங்கி, இன்று ஏரிகள் மற்றும் குளங்களை மீட்டெடுக்கும் 25 ஆண்டுகால மக்கள் இயக்கம்."
            : "What began in 2001 as a grassroots women's collective grew into a 25-year movement reviving lakes and empowering communities."
        }
        className="bg-[#f9fafb] text-foreground border-b border-border"
      />

      {/* Full Core About Content */}
      <AboutSection showHeader={false} />

      {/* Team Section */}
      <TeamSection />

      <Footer />
    </main>
  );
}
