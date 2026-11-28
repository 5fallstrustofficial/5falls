"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WaterBodiesSection from "@/components/WaterBodiesSection";
import LightboxModal from "@/components/LightboxModal";
import DonateModal from "@/components/DonateModal";
import { useLanguage } from "@/context/LanguageContext";

export default function WaterBodiesPage() {
  const [donateModalOpen, setDonateModalOpen] = useState(false);
  const [lightboxModal, setLightboxModal] = useState<{
    isOpen: boolean;
    src: string;
    alt: string;
  }>({
    isOpen: false,
    src: "",
    alt: "",
  });

  const { isTamil } = useLanguage();

  return (
    <main className="min-h-screen bg-[#f9fafb] text-ink">
      <Navbar onOpenDonate={() => setDonateModalOpen(true)} />

      {/* Simple Editorial Header */}
      <section className="pt-32 sm:pt-36 pb-6 px-4 sm:px-6 bg-[#f9fafb]">
        <div className="max-w-6xl mx-auto border-b border-[#dce2ea] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary mb-2">
            {isTamil ? "நீர்நிலைகள்" : "WATER BODIES"}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            {isTamil ? "நாம் மீட்டெடுத்த நீர்நிலைகள்" : "Lakes & Ponds We've Revived"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-slate max-w-xl">
            {isTamil
              ? "தாம்பரம் முதல் காஞ்சிபுரம் வரை தூர்வாரி மீட்டெடுக்கப்பட்ட ஏரிகள் மற்றும் குளங்கள்."
              : "Restoring neglected lakes and village ponds across Tambaram, Tindivanam, and Kanchipuram."}
          </p>
        </div>
      </section>

      {/* In-Depth Water Bodies Explorer */}
      <WaterBodiesSection
        showHeader={false}
        onOpenDonate={() => setDonateModalOpen(true)}
        onOpenLightbox={(src, alt) => setLightboxModal({ isOpen: true, src, alt })}
      />

      <Footer />

      {/* Modals */}
      <LightboxModal
        isOpen={lightboxModal.isOpen}
        onClose={() => setLightboxModal({ ...lightboxModal, isOpen: false })}
        imageSrc={lightboxModal.src}
        alt={lightboxModal.alt}
      />
      <DonateModal
        isOpen={donateModalOpen}
        onClose={() => setDonateModalOpen(false)}
      />
    </main>
  );
}
