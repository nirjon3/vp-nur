"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { formatDateShort } from "@/lib/format";
import {
  PhotoLightboxModal,
  type LightboxPhoto,
} from "@/components/shared/photo-lightbox-modal";
import type { MediaItem } from "@/types/content";

export function MediaCarousel({
  items,
  locale,
}: {
  items: MediaItem[];
  locale: Locale;
}) {
  const bn = locale === "bn";
  const [active, setActive] = React.useState<MediaItem | null>(null);
  const [isPaused, setIsPaused] = React.useState(false);

  // Duplicate items for a seamless continuous infinite scroll loop
  const duplicated = React.useMemo(() => [...items, ...items], [items]);

  const lightboxPhotos = React.useMemo<LightboxPhoto[]>(() => {
    if (!active) return [];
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

  return (
    <div className="relative overflow-hidden py-4">
      {/* Header */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <h2 className="bn-heading text-2xl text-forest sm:text-3xl">
              {bn ? "মাঠপর্যায়ের কার্যক্রম ও আলোকচিত্র" : "Field Work & Activities"}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href={localePath(locale, "/media")}
              className="group inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-forest hover:text-forest-deep"
            >
              {bn ? "সব ছবি দেখুন" : "View all photos"}
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>

      {/* Continuous 4:3 Photo Marquee Track */}
      <div
        className="group/track relative mt-7 overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className={`animate-continuous-scroll flex gap-5 px-4 ${
            isPaused || active ? "[animation-play-state:paused]" : ""
          }`}
          style={{ willChange: "transform" }}
        >
          {duplicated.map((item, index) => {
            const thumb = item.imageUrl;
            if (!thumb) return null;

            return (
              <button
                key={`${item.id}-${index}`}
                type="button"
                onClick={() => setActive(item)}
                aria-label={item.title[locale]}
                className="group relative aspect-[4/3] w-[320px] shrink-0 overflow-hidden rounded-[2px] bg-forest-deep text-left shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest sm:w-[390px] lg:w-[430px]"
              >
                <Image
                  src={thumb}
                  alt={item.title[locale]}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(min-width: 1024px) 430px, (min-width: 640px) 390px, 320px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-forest-ink via-forest-ink/30 to-transparent opacity-90 transition-opacity group-hover:opacity-100"
                />

                {/* Bottom Content (Photograph badge on top removed per user request) */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-4 pt-10">
                  <p className="bn-heading text-[15.5px] font-semibold leading-snug text-white drop-shadow-sm group-hover:text-gold sm:text-[16.5px]">
                    {item.title[locale]}
                  </p>
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#b9c2b4]">
                    {formatDateShort(item.date, locale)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Photo 3D Natural-Aspect Lightbox Modal */}
      <PhotoLightboxModal
        isOpen={Boolean(active && lightboxPhotos.length > 0)}
        photos={lightboxPhotos}
        onClose={() => setActive(null)}
        closeLabel={bn ? "বন্ধ করুন" : "Close"}
        prevLabel={bn ? "পূর্ববর্তী ছবি" : "Previous photo"}
        nextLabel={bn ? "পরবর্তী ছবি" : "Next photo"}
        ariaLabel={active?.title[locale] ?? (bn ? "ছবি" : "Photo")}
      />
    </div>
  );
}
