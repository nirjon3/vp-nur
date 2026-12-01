"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { getCircularOffset } from "@/lib/carousel";
import {
  PhotoLightboxModal,
  type LightboxPhoto,
} from "@/components/shared/photo-lightbox-modal";
import type { MediaItem } from "@/types/content";

interface PhotoSlide extends LightboxPhoto {
  key: string;
}

export function MediaCarousel({
  items,
  locale,
}: {
  items: MediaItem[];
  locale: Locale;
}) {
  const bn = locale === "bn";
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);
  const touchStartX = React.useRef<number | null>(null);

  // Flatten all unique gallery photos cleanly so every album photo participates
  const slides = React.useMemo<PhotoSlide[]>(() => {
    const out: PhotoSlide[] = [];
    const seen = new Set<string>();
    for (const item of items) {
      const list =
        item.images && item.images.length > 0
          ? item.images
          : item.imageUrl
          ? [item.imageUrl]
          : [];
      list.forEach((src, i) => {
        if (!seen.has(src)) {
          seen.add(src);
          out.push({
            key: `${item.id}-${i}`,
            src,
            alt: item.title[locale],
          });
        }
      });
    }
    return out;
  }, [items, locale]);

  const total = slides.length;
  const isLightboxOpen = lightboxIndex !== null;

  const handlePrev = React.useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = React.useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  // Automatic sequential slide every 3s
  React.useEffect(() => {
    if (total <= 1 || isPaused || isLightboxOpen) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % total);
    }, 3000);
    return () => clearInterval(timer);
  }, [total, isPaused, isLightboxOpen]);

  if (total === 0) return null;

  return (
    <div className="relative overflow-hidden py-4 sm:py-6">
      {/* Centered Heading */}
      <div className="mx-auto max-w-[1280px] px-4 text-center sm:px-6 lg:px-10">
        <h2 className="bn-heading text-2xl font-bold text-forest sm:text-3xl lg:text-[34px]">
          {bn ? "ফটো গ্যালারি" : "Photo Gallery"}
        </h2>
        <div className="mx-auto mt-3 flex items-center justify-center">
          <span className="h-[2px] w-10 bg-forest/30" />
          <span className="mx-1.5 h-2.5 w-2.5 rounded-full bg-forest" />
          <span className="h-[2px] w-10 bg-forest/30" />
        </div>
      </div>

      {/* 3D Layered Natural-Aspect Photo Carousel */}
      <div
        className="relative mx-auto mt-8 flex h-[320px] max-w-6xl items-center justify-center sm:h-[400px] lg:h-[440px]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || total <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const deltaX = endX - touchStartX.current;
          touchStartX.current = null;
          if (deltaX > 40) handlePrev();
          else if (deltaX < -40) handleNext();
        }}
      >
        {total > 1 ? (
          <button
            type="button"
            onClick={handlePrev}
            aria-label={bn ? "পূর্ববর্তী ছবি" : "Previous photo"}
            className="absolute left-2 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-forest shadow-lg transition-all hover:scale-110 hover:border-forest hover:bg-forest hover:text-white sm:left-4 sm:h-11 sm:w-11"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        {total > 1 ? (
          <button
            type="button"
            onClick={handleNext}
            aria-label={bn ? "পরবর্তী ছবি" : "Next photo"}
            className="absolute right-2 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-forest shadow-lg transition-all hover:scale-110 hover:border-forest hover:bg-forest hover:text-white sm:right-4 sm:h-11 sm:w-11"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : null}

        <div className="relative flex h-full w-full items-center justify-center">
          {slides.map((slide, index) => {
            const offset = getCircularOffset(index, currentIndex, total);
            const isVisible = Math.abs(offset) <= 2;

            let transformClass = "translate-x-0 scale-50 opacity-0 pointer-events-none z-0";
            if (offset === 0) {
              transformClass = "translate-x-0 scale-100 opacity-100 z-30 shadow-2xl";
            } else if (offset === -1) {
              transformClass =
                "-translate-x-[32%] sm:-translate-x-[54%] lg:-translate-x-[62%] scale-[0.82] opacity-95 z-20 shadow-xl brightness-95 hover:brightness-100";
            } else if (offset === 1) {
              transformClass =
                "translate-x-[32%] sm:translate-x-[54%] lg:translate-x-[62%] scale-[0.82] opacity-95 z-20 shadow-xl brightness-95 hover:brightness-100";
            } else if (offset === -2) {
              transformClass =
                "hidden md:block md:-translate-x-[94%] lg:-translate-x-[112%] scale-[0.66] opacity-85 z-10 shadow-lg brightness-90 hover:brightness-100";
            } else if (offset === 2) {
              transformClass =
                "hidden md:block md:translate-x-[94%] lg:translate-x-[112%] scale-[0.66] opacity-85 z-10 shadow-lg brightness-90 hover:brightness-100";
            }

            return (
              <div
                key={slide.key}
                aria-hidden={!isVisible}
                onClick={() => {
                  if (offset === 0) {
                    setLightboxIndex(index);
                  } else if (isVisible) {
                    setCurrentIndex(index);
                  }
                }}
                className={`absolute cursor-pointer overflow-hidden rounded-2xl transition-all duration-700 ease-out ${transformClass}`}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  width={0}
                  height={0}
                  sizes="(min-width: 1024px) 520px, 80vw"
                  unoptimized
                  style={{ width: "auto", height: "auto" }}
                  className="block max-h-[290px] max-w-[76vw] sm:max-h-[370px] sm:max-w-[440px] lg:max-h-[410px] lg:max-w-[520px] rounded-2xl"
                  priority={offset === 0}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Centered Pill CTA ("আরও দেখুন" / "View More") */}
      <div className="mt-7 text-center">
        <Link
          href={localePath(locale, "/media")}
          className="inline-flex items-center justify-center rounded-full bg-forest px-8 py-2.5 text-[13.5px] font-bold text-white shadow-md transition-all hover:scale-105 hover:bg-forest-deep"
        >
          {bn ? "আরও দেখুন" : "View More"}
        </Link>
      </div>

      {/* Full Multi-Photo 3D Lightbox System (Auto-slide, Prev/Next, Swipe, Natural Size) */}
      <PhotoLightboxModal
        isOpen={isLightboxOpen}
        photos={slides}
        initialIndex={lightboxIndex ?? 0}
        onClose={() => setLightboxIndex(null)}
        closeLabel={bn ? "বন্ধ করুন" : "Close"}
        prevLabel={bn ? "পূর্ববর্তী ছবি" : "Previous photo"}
        nextLabel={bn ? "পরবর্তী ছবি" : "Next photo"}
        ariaLabel={slides[lightboxIndex ?? 0]?.alt ?? (bn ? "ফটো গ্যালারি" : "Photo Gallery")}
      />
    </div>
  );
}
