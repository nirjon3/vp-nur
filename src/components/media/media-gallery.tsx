"use client";

import * as React from "react";
import Image from "next/image";
import { X, Camera, Play, ExternalLink } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatDateShort } from "@/lib/format";
import {
  PhotoLightboxModal,
  type LightboxPhoto,
} from "@/components/shared/photo-lightbox-modal";
import type { MediaItem, MediaKind } from "@/types/content";

const kinds: (MediaKind | "all")[] = ["all", "photo", "video", "interview", "speech", "event"];

interface MediaCardItemProps {
  item: MediaItem;
  locale: Locale;
  bn: boolean;
  onOpen: () => void;
}

function MediaCardItem({ item, locale, bn, onOpen }: MediaCardItemProps) {
  const itemImages = item.images && item.images.length > 0 ? item.images : (item.imageUrl ? [item.imageUrl] : []);
  const photoCount = itemImages.length;
  const isAlbum = photoCount > 1;

  const [hoverIndex, setHoverIndex] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);

  // Auto-slide thumbnail on hover/focus every 3 sec if there are multiple images
  React.useEffect(() => {
    if (!isAlbum || !isHovered) return;
    const interval = setInterval(() => {
      setHoverIndex((prev) => (prev + 1) % itemImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isAlbum, isHovered, itemImages.length]);

  const currentThumb = isAlbum && isHovered
    ? itemImages[hoverIndex]
    : (item.imageUrl ?? (item.youtubeId ? `https://img.youtube.com/vi/${item.youtubeId}/hqdefault.jpg` : null));

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoverIndex(0);
      }}
      className="group relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-[2px] bg-forest-deep p-4 text-left transition-all hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
    >
      {currentThumb ? (
        <>
          <Image
            key={currentThumb}
            src={currentThumb}
            alt={item.title[locale]}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-forest-ink via-forest-ink/40 to-forest-ink/20 group-hover:from-forest-ink/95"
          />
        </>
      ) : null}

      {item.youtubeId ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        >
          <span className="flex h-13 w-13 items-center justify-center rounded-full bg-forest text-white shadow-lg ring-2 ring-gold transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>
      ) : null}

      <span className="relative z-10 flex items-center justify-end">
        {isAlbum ? (
          <span className="rounded-[2px] bg-forest-ink/85 px-2 py-0.5 text-[11px] font-bold text-gold shadow-xs backdrop-blur-xs">
            {isHovered ? `${hoverIndex + 1}/${photoCount}` : `${photoCount} ${bn ? "ছবি" : "Photos"}`}
          </span>
        ) : null}
      </span>

      <span className="relative z-10">
        <span className="bn block text-[12.5px] font-semibold leading-snug text-white drop-shadow-xs line-clamp-2">
          {item.title[locale]}
        </span>
        <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#b9cbb4]">
          {formatDateShort(item.date, locale)}
        </span>
      </span>
    </button>
  );
}

export function MediaGallery({ items, locale }: { items: MediaItem[]; locale: Locale }) {
  const dict = getDictionary(locale);
  const bn = locale === "bn";
  const [kind, setKind] = React.useState<MediaKind | "all">("all");
  const [active, setActive] = React.useState<MediaItem | null>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);

  const filtered = items.filter((i) => kind === "all" || i.kind === kind);

  const lightboxPhotos = React.useMemo<LightboxPhoto[]>(() => {
    if (!active || active.youtubeId) return [];
    const list =
      active.images && active.images.length > 0
        ? active.images
        : active.imageUrl
        ? [active.imageUrl]
        : [];
    return list.map((src, idx) => ({
      src,
      alt: list.length > 1 ? `${active.title[locale]} — ${idx + 1}` : active.title[locale],
    }));
  }, [active, locale]);

  const isVideoOrEmptyModal = Boolean(
    active && (active.youtubeId || lightboxPhotos.length === 0)
  );

  React.useEffect(() => {
    if (!isVideoOrEmptyModal) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isVideoOrEmptyModal]);

  const kindLabel = (k: MediaKind | "all") => {
    if (k === "all") return bn ? "সব" : "All";
    const map: Record<MediaKind, [string, string]> = {
      photo: ["ছবি", "Photos"],
      video: ["ভিডিও", "Videos"],
      interview: ["সাক্ষাৎকার", "Interviews"],
      speech: ["বক্তৃতা", "Speeches"],
      event: ["অনুষ্ঠান", "Events"],
    };
    return bn ? map[k][0] : map[k][1];
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={bn ? "মিডিয়া ফিল্টার" : "Media filter"}>
        {kinds.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            aria-pressed={kind === k}
            className={`h-9 rounded-[2px] border px-3 text-[12px] font-semibold transition-colors ${
              kind === k
                ? "border-forest bg-forest text-white"
                : "border-line-strong bg-white text-body hover:border-forest hover:text-forest"
            }`}
          >
            {kindLabel(k)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-12 rounded-[2px] border border-dashed border-line-strong bg-offwhite p-10 text-center text-muted">
          {dict.common.noResults}
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filtered.map((item) => (
            <li key={item.id}>
              <MediaCardItem
                item={item}
                locale={locale}
                bn={bn}
                onOpen={() => setActive(item)}
              />
            </li>
          ))}
        </ul>
      )}

      {/* Photo & Album Lightbox Modal (Shared natural-size 3D slider) */}
      <PhotoLightboxModal
        isOpen={Boolean(active && !active.youtubeId && lightboxPhotos.length > 0)}
        photos={lightboxPhotos}
        onClose={() => setActive(null)}
        closeLabel={dict.common.close}
        prevLabel={bn ? "পূর্ববর্তী ছবি" : "Previous photo"}
        nextLabel={bn ? "পরবর্তী ছবি" : "Next photo"}
        ariaLabel={active?.title[locale] ?? (bn ? "ছবি" : "Photo")}
      />

      {/* Video Player / Empty Placeholder Modal */}
      {isVideoOrEmptyModal && active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title[locale]}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setActive(null)}
        >
          {active.youtubeId ? (
            <div
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#0b1710] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                ref={closeRef}
                type="button"
                onClick={() => setActive(null)}
                aria-label={dict.common.close}
                className="absolute right-3.5 top-3.5 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition-all hover:border-gold hover:bg-forest hover:text-gold"
              >
                <X aria-hidden="true" className="h-4.5 w-4.5" />
              </button>
              <div className="aspect-video w-full overflow-hidden bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${encodeURIComponent(active.youtubeId)}?rel=0&autoplay=1`}
                  title={active.title[locale]}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="border-t border-white/10 bg-[#0b1710] px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="bn-heading text-[16px] sm:text-[17px] font-bold text-white leading-snug">
                    {active.title[locale]}
                  </p>
                  {active.sourceUrl ? (
                    <a
                      href={active.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11.5px] font-semibold text-gold transition-colors hover:bg-gold hover:text-forest-ink"
                    >
                      <span>{active.sourceLabel?.[locale] ?? (bn ? "উৎস দেখুন" : "View source")}</span>
                      <ExternalLink aria-hidden="true" className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <div
              className="relative flex w-full max-w-lg flex-col items-center justify-center gap-3 rounded-2xl bg-forest-deep p-8 text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                ref={closeRef}
                type="button"
                onClick={() => setActive(null)}
                aria-label={dict.common.close}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white hover:bg-forest"
              >
                <X aria-hidden="true" className="h-4.5 w-4.5" />
              </button>
              <Camera aria-hidden="true" className="h-10 w-10 text-gold/70" />
              <p className="bn text-sm leading-6 text-[#cfd6cb]">
                {bn
                  ? "অনুমতিপ্রাপ্ত ছবি/ভিডিও এখনো সংযুক্ত করা হয়নি।"
                  : "An authorised image/video has not yet been attached."}
              </p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
