"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Play, Eye, Search, RotateCcw, Pin } from "lucide-react";
import { DEFAULT_GALLERY_ITEMS, type GalleryItem } from "@/data/galleryData";
import DateRangeFilter from "@/components/DateRangeFilter";
import { ALL_TIME, matchesDateRange, type DateRange } from "@/lib/dateRange";

interface MediaGalleryProps {
  onOpenVideo: (src: string, title: string) => void;
  onOpenLightbox: (src: string, alt: string) => void;
  showHeader?: boolean;
}

export default function MediaGallery({
  onOpenVideo,
  onOpenLightbox,
  showHeader = true,
}: MediaGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [mediaTypeFilter, setMediaTypeFilter] = useState<"all" | "image" | "video">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange>(ALL_TIME);
  const [sortBy, setSortBy] = useState<"default" | "az" | "za">("default");
  const [items, setItems] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);

  useEffect(() => {
    fetch("/api/gallery")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: GalleryItem[] } | null) => {
        if (data?.items) {
          setItems(data.items);
        }
      })
      .catch(() => {
        // Keep static fallback cleanly
      });
  }, []);

  const counts = useMemo(
    () => ({
      all: items.length,
      videos: items.filter((i) => i.category === "videos").length,
      lake: items.filter((i) => i.category === "lake").length,
      events: items.filter((i) => i.category === "events").length,
      work: items.filter((i) => i.category === "work").length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (mediaTypeFilter !== "all" && item.type !== mediaTypeFilter) return false;
      if (q && !item.title.toLowerCase().includes(q)) return false;
      if (!matchesDateRange(item.createdAt, dateRange)) return false;
      return true;
    });
    if (sortBy === "az") return [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "za") return [...list].sort((a, b) => b.title.localeCompare(a.title));
    return [...list].sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0));
  }, [items, activeCategory, mediaTypeFilter, searchQuery, dateRange, sortBy]);

  const hasActiveFilter =
    activeCategory !== "all" || mediaTypeFilter !== "all" || searchQuery.trim() !== "" || dateRange.preset !== "all" || sortBy !== "default";

  const resetFilters = () => {
    setActiveCategory("all");
    setMediaTypeFilter("all");
    setSearchQuery("");
    setDateRange(ALL_TIME);
    setSortBy("default");
  };

  return (
    <section id="gallery" className={`${showHeader ? "py-20" : "pt-8 pb-16"} px-4 sm:px-6 bg-[#f9fafb] border-t border-[#dce2ea]`}>
      <div className="max-w-6xl mx-auto">
        {showHeader && (
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-ink mb-3">
              Media & Field Documentation
            </h2>
            <p className="text-ink-slate text-base sm:text-lg">
              High-definition photographs and video reels chronicling every milestone of the lake revival.
            </p>
          </div>
        )}

        {/* Detailed Filter Toolbar */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-ink-mute absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search photos & videos by title..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#dce2ea] bg-white text-sm text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={mediaTypeFilter}
                onChange={(e) => setMediaTypeFilter(e.target.value as "all" | "image" | "video")}
                aria-label="Filter by media type"
                className="h-10 rounded-xl border border-[#dce2ea] bg-white px-3 text-xs font-semibold text-ink focus:outline-none focus:border-primary"
              >
                <option value="all">All Types</option>
                <option value="image">Photos Only</option>
                <option value="video">Videos Only</option>
              </select>

              <DateRangeFilter value={dateRange} onChange={setDateRange} />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "default" | "az" | "za")}
                aria-label="Sort media"
                className="h-10 rounded-xl border border-[#dce2ea] bg-white px-3 text-xs font-semibold text-ink focus:outline-none focus:border-primary"
              >
                <option value="default">Sort: Latest</option>
                <option value="az">Title: A → Z</option>
                <option value="za">Title: Z → A</option>
              </select>

              {hasActiveFilter && (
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
              {[
                { id: "all", label: `All Media (${counts.all})` },
                { id: "videos", label: `Reels & Videos (${counts.videos})` },
                { id: "lake", label: `Lake & Water (${counts.lake})` },
                { id: "events", label: `Events & Ministers (${counts.events})` },
                { id: "work", label: `Field Operations (${counts.work})` },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    activeCategory === cat.id
                      ? "bg-primary text-white shadow-xs"
                      : "bg-white text-ink-slate border border-[#dce2ea] hover:bg-slate-50"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-medium text-ink-steel">
              Showing {filteredItems.length} of {items.length}
            </span>
          </div>
        </div>

        {filteredItems.length === 0 && (
          <div className="rounded-2xl border border-[#dce2ea] bg-white p-10 text-center space-y-3">
            <p className="text-sm text-ink-slate">No gallery media matches your current filters.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="pill-secondary text-xs h-8 px-4"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id ?? idx}
              className="group relative aspect-[4/3] rounded-card overflow-hidden border border-[#dce2ea] bg-slate-900 cursor-pointer shadow-xs hover:border-primary/50 transition-all"
              onClick={() => {
                if (item.type === "video") {
                  onOpenVideo(item.src, item.title);
                } else {
                  onOpenLightbox(item.src, item.title);
                }
              }}
            >
              {item.type === "video" && !item.poster ? (
                <video
                  src={item.src}
                  muted
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <Image
                  src={item.poster || item.src}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

              {/* Pinned & Type Badges */}
              {item.is_pinned && (
                <div className="absolute top-2.5 left-2.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold shadow-sm">
                    <Pin className="w-2.5 h-2.5 fill-white" />
                    Pinned
                  </span>
                </div>
              )}
              <div className="absolute top-2.5 right-2.5">
                {item.type === "video" ? (
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-sm">
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center">
                    <Eye className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>

              {/* Caption */}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                <p className="text-xs font-semibold line-clamp-2 drop-shadow-sm leading-tight">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
