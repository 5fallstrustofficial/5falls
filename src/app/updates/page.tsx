"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, RotateCcw } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LightboxModal from "@/components/LightboxModal";
import { ScrollTimeline } from "@/components/scroll-timeline";
import {
  DEFAULT_UPDATE_CATEGORIES,
  UPDATES_TIMELINE,
  type UpdatePost,
} from "@/data/siteData";

export default function UpdatesPage() {
  const [filter, setFilter] = useState<string>("all");
  const [mediaFilter, setMediaFilter] = useState<"all" | "images" | "video" | "text">("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [updates, setUpdates] = useState<UpdatePost[]>(UPDATES_TIMELINE);

  useEffect(() => {
    fetch("/api/updates")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { updates?: UpdatePost[] } | null) => {
        if (data?.updates && data.updates.length > 0) {
          setUpdates(data.updates);
        }
      })
      .catch(() => {
        // Keep static fallback cleanly
      });
  }, []);

  const [lightboxModal, setLightboxModal] = useState<{
    isOpen: boolean;
    src: string;
    alt: string;
  }>({
    isOpen: false,
    src: "",
    alt: "",
  });

  const categories = useMemo(() => {
    const map = new Map<string, string>(
      DEFAULT_UPDATE_CATEGORIES.map((c) => [c.id, c.label])
    );
    for (const u of updates) {
      if (u.category && !map.has(u.category)) {
        map.set(u.category, u.category);
      }
    }
    return [
      { id: "all", label: "All Updates" },
      ...Array.from(map.entries()).map(([id, label]) => ({ id, label })),
    ];
  }, [updates]);

  const months = useMemo(() => {
    const set = new Set<string>();
    for (const u of updates) {
      if (u.date && u.date.length >= 7) set.add(u.date.slice(0, 7));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [updates]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = updates.filter((p) => {
      if (filter !== "all" && p.category !== filter) return false;
      if (monthFilter !== "all" && !p.date.startsWith(monthFilter)) return false;
      const hasImgs = (p.images?.length ?? 0) > 0;
      const hasVid = Boolean(p.video?.src);
      if (mediaFilter === "images" && !hasImgs) return false;
      if (mediaFilter === "video" && !hasVid) return false;
      if (mediaFilter === "text" && (hasImgs || hasVid)) return false;
      if (q) {
        const hay = `${p.title} ${p.description} ${p.displayDate} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) =>
      sortOrder === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)
    );
  }, [updates, filter, mediaFilter, monthFilter, sortOrder, searchQuery]);

  const hasFilters =
    filter !== "all" ||
    mediaFilter !== "all" ||
    monthFilter !== "all" ||
    sortOrder !== "newest" ||
    searchQuery.trim() !== "";

  const resetFilters = () => {
    setFilter("all");
    setMediaFilter("all");
    setMonthFilter("all");
    setSortOrder("newest");
    setSearchQuery("");
  };

  return (
    <main className="min-h-screen bg-[#f9fafb] text-ink">
      <Navbar />

      {/* Simple Editorial Header */}
      <section className="pt-32 sm:pt-36 pb-6 px-4 sm:px-6 bg-[#f9fafb]">
        <div className="max-w-6xl mx-auto border-b border-[#dce2ea] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary mb-2">
            FIELD UPDATES
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            Field Updates & News Archive
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-slate max-w-2xl">
            Direct dispatches from our restoration sites — tracking excavation milestones, civic inspections, tree plantations, and rainwater retention.
          </p>
        </div>
      </section>

      {/* Detailed Filter Toolbar */}
      <section className="pt-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-ink-mute absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search updates by title, description, or date..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#dce2ea] bg-white text-sm text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={mediaFilter}
                onChange={(e) => setMediaFilter(e.target.value as "all" | "images" | "video" | "text")}
                aria-label="Filter by attachment type"
                className="h-10 rounded-xl border border-[#dce2ea] bg-white px-3 text-xs font-semibold text-ink focus:outline-none focus:border-primary"
              >
                <option value="all">All Media</option>
                <option value="images">With Photos</option>
                <option value="video">With Video</option>
                <option value="text">Text Only</option>
              </select>

              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                aria-label="Filter by month"
                className="h-10 rounded-xl border border-[#dce2ea] bg-white px-3 text-xs font-semibold text-ink focus:outline-none focus:border-primary"
              >
                <option value="all">All Months</option>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
                aria-label="Sort updates"
                className="h-10 rounded-xl border border-[#dce2ea] bg-white px-3 text-xs font-semibold text-ink focus:outline-none focus:border-primary"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-[#dce2ea] bg-white text-xs font-semibold text-ink-steel hover:text-ink"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    filter === cat.id
                      ? "bg-primary text-white shadow-xs"
                      : "bg-white text-ink-slate border border-[#dce2ea] hover:bg-slate-100"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-medium text-ink-steel">
              Showing {filteredPosts.length} of {updates.length}
            </span>
          </div>
        </div>
      </section>

      {filteredPosts.length === 0 ? (
        <section className="py-16 px-4 sm:px-6">
          <div className="max-w-xl mx-auto rounded-2xl border border-[#dce2ea] bg-white p-10 text-center space-y-3">
            <p className="text-sm text-ink-slate">No field updates match your current filters.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="pill-secondary text-xs h-8 px-4"
            >
              Reset filters
            </button>
          </div>
        </section>
      ) : (
        <ScrollTimeline
          items={filteredPosts}
          onOpenLightbox={(src, alt) => setLightboxModal({ isOpen: true, src, alt })}
        />
      )}

      <Footer />

      <LightboxModal
        isOpen={lightboxModal.isOpen}
        onClose={() => setLightboxModal({ ...lightboxModal, isOpen: false })}
        imageSrc={lightboxModal.src}
        alt={lightboxModal.alt}
      />
    </main>
  );
}
