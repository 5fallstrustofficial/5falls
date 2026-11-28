"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MediaGallery from "@/components/MediaGallery";
import VideoModal from "@/components/VideoModal";
import LightboxModal from "@/components/LightboxModal";

export default function GalleryPage() {
  const [videoModal, setVideoModal] = useState<{
    isOpen: boolean;
    src: string;
    title: string;
  }>({
    isOpen: false,
    src: "",
    title: "",
  });
  const [lightboxModal, setLightboxModal] = useState<{
    isOpen: boolean;
    src: string;
    alt: string;
  }>({
    isOpen: false,
    src: "",
    alt: "",
  });

  return (
    <main className="min-h-screen bg-[#f9fafb] text-ink">
      <Navbar />

      {/* Simple Editorial Header */}
      <section className="pt-32 sm:pt-36 pb-6 px-4 sm:px-6 bg-[#f9fafb]">
        <div className="max-w-6xl mx-auto border-b border-[#dce2ea] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary mb-2">
            GALLERY
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            Photos, Reels & Field Archive
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-slate max-w-2xl">
            Photographs and video reels chronicling lake excavation, bank reshaping, palm planting drives, and community celebrations.
          </p>
        </div>
      </section>

      {/* Filterable Media Gallery */}
      <MediaGallery
        showHeader={false}
        onOpenVideo={(src, title) => setVideoModal({ isOpen: true, src, title })}
        onOpenLightbox={(src, alt) => setLightboxModal({ isOpen: true, src, alt })}
      />

      <Footer />

      {/* Modals */}
      <VideoModal
        isOpen={videoModal.isOpen}
        onClose={() => setVideoModal({ ...videoModal, isOpen: false })}
        videoSrc={videoModal.src}
        title={videoModal.title}
      />
      <LightboxModal
        isOpen={lightboxModal.isOpen}
        onClose={() => setLightboxModal({ ...lightboxModal, isOpen: false })}
        imageSrc={lightboxModal.src}
        alt={lightboxModal.alt}
      />
    </main>
  );
}
