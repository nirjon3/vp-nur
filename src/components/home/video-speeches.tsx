"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { Container } from "@/components/ui/layout";
import { formatDateShort } from "@/lib/format";
import { getYoutubeEmbedUrl } from "@/lib/youtube";
import type { MediaItem } from "@/types/content";

/** Compute signed shortest circular offset from current slide index. */
function getCircularOffset(index: number, current: number, total: number): number {
  let diff = index - current;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function VideoSpeeches({
  items,
  locale,
}: {
  items: MediaItem[];
  locale: Locale;
}) {
  const bn = locale === "bn";
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [activeVideo, setActiveVideo] = React.useState<MediaItem | null>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);

  const total = items.length;

  const handlePrev = React.useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = React.useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  // Automatic sequential video slide ("akter por akta video slide hoby")
  React.useEffect(() => {
    if (total <= 1 || isPaused || activeVideo) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % total);
    }, 2500);
    return () => clearInterval(timer);
  }, [total, isPaused, activeVideo]);

  // Modal keyboard & scroll-lock handling
  React.useEffect(() => {
    if (!activeVideo) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveVideo(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeVideo]);

  if (total === 0) return null;

  return (
    <section className="overflow-hidden border-t border-line bg-offwhite py-14 sm:py-20">
      <Container>
        {/* Centered Header with Accent Line & Dot */}
        <div className="text-center">
          <h2 className="bn-heading text-2xl font-bold text-forest sm:text-3xl lg:text-[34px]">
            {bn ? "বক্তৃতা ও সাক্ষাৎকার" : "Speeches & Interviews"}
          </h2>
          <div className="mx-auto mt-3 flex items-center justify-center">
            <span className="h-[2px] w-10 bg-forest/30" />
            <span className="mx-1.5 h-2.5 w-2.5 rounded-full bg-forest" />
            <span className="h-[2px] w-10 bg-forest/30" />
          </div>
        </div>

        {/* 3D Layered Coverflow Carousel */}
        <div
          className="relative mx-auto mt-10 flex h-[310px] max-w-6xl items-center justify-center sm:h-[380px] lg:h-[420px]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Left Navigation Arrow */}
          {total > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              aria-label={bn ? "পূর্ববর্তী ভিডিও" : "Previous video"}
              className="absolute left-1 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-forest shadow-lg transition-all hover:scale-110 hover:border-forest hover:bg-forest hover:text-white sm:left-3 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : null}

          {/* Right Navigation Arrow */}
          {total > 1 ? (
            <button
              type="button"
              onClick={handleNext}
              aria-label={bn ? "পরবর্তী ভিডিও" : "Next video"}
              className="absolute right-1 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-forest shadow-lg transition-all hover:scale-110 hover:border-forest hover:bg-forest hover:text-white sm:right-3 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : null}

          {/* Layered Slides */}
          <div className="relative flex h-full w-full items-center justify-center">
            {items.map((video, index) => {
              const offset = getCircularOffset(index, currentIndex, total);
              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= 2;

              const thumb =
                video.imageUrl ??
                (video.youtubeId
                  ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
                  : null);

              // Responsive 3D coverflow positioning & layering
              let transformClass = "translate-x-0 scale-50 opacity-0 pointer-events-none z-0";
              if (offset === 0) {
                transformClass =
                  "translate-x-0 scale-100 opacity-100 z-30 shadow-2xl ring-1 ring-forest/15";
              } else if (offset === -1) {
                transformClass =
                  "-translate-x-[26%] sm:-translate-x-[48%] lg:-translate-x-[56%] scale-[0.84] opacity-95 z-20 shadow-xl brightness-95 hover:brightness-100";
              } else if (offset === 1) {
                transformClass =
                  "translate-x-[26%] sm:translate-x-[48%] lg:translate-x-[56%] scale-[0.84] opacity-95 z-20 shadow-xl brightness-95 hover:brightness-100";
              } else if (offset === -2) {
                transformClass =
                  "hidden md:block md:-translate-x-[86%] lg:-translate-x-[102%] scale-[0.68] opacity-85 z-10 shadow-lg brightness-90 hover:brightness-100";
              } else if (offset === 2) {
                transformClass =
                  "hidden md:block md:translate-x-[86%] lg:translate-x-[102%] scale-[0.68] opacity-85 z-10 shadow-lg brightness-90 hover:brightness-100";
              }

              return (
                <div
                  key={video.id}
                  aria-hidden={!isVisible}
                  onClick={() => {
                    if (offset === 0) {
                      setActiveVideo(video);
                    } else if (isVisible) {
                      setCurrentIndex(index);
                    }
                  }}
                  className={`absolute w-[285px] sm:w-[420px] md:w-[490px] lg:w-[540px] cursor-pointer overflow-hidden rounded-2xl border border-line bg-white transition-all duration-700 ease-out ${transformClass}`}
                >
                  {/* 16:9 Video Thumbnail */}
                  <div className="relative aspect-video w-full overflow-hidden bg-forest-deep">
                    {thumb ? (
                      <Image
                        src={thumb}
                        alt={video.title[locale]}
                        fill
                        sizes="(min-width: 1024px) 540px, (min-width: 640px) 420px, 285px"
                        className="object-cover"
                        priority={offset === 0}
                      />
                    ) : null}
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 transition-colors ${
                        offset === 0 ? "bg-black/20 hover:bg-black/10" : "bg-black/35"
                      }`}
                    />

                    {/* Center Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span
                        className={`flex items-center justify-center rounded-full bg-gold/95 text-forest-ink shadow-lg transition-transform duration-300 ${
                          offset === 0
                            ? "h-12 w-12 sm:h-14 sm:w-14 hover:scale-110"
                            : "h-10 w-10 opacity-85"
                        }`}
                      >
                        <Play className="h-5 w-5 fill-forest-ink pl-0.5" />
                      </span>
                    </div>

                    {/* Source / Channel Tag */}
                    {video.sourceLabel ? (
                      <span className="absolute bottom-2.5 right-2.5 rounded-[3px] bg-forest-ink/85 px-2 py-0.5 text-[10.5px] font-semibold text-gold backdrop-blur-xs">
                        {video.sourceLabel[locale]}
                      </span>
                    ) : null}
                  </div>

                  {/* Card Caption Strip */}
                  <div className="p-3.5 sm:p-4">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                      {formatDateShort(video.date, locale)}
                    </span>
                    <h3 className="bn-heading mt-1 line-clamp-2 text-[14px] font-bold leading-snug text-charcoal sm:text-[16px]">
                      {video.title[locale]}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Centered Bottom Pill CTA Button ("আরও দেখুন" / "View More") */}
        <div className="mt-8 text-center">
          <Link
            href={localePath(locale, "/speeches")}
            className="inline-flex items-center justify-center rounded-full bg-forest px-8 py-2.5 text-[13.5px] font-bold text-white shadow-md transition-all hover:scale-105 hover:bg-forest-deep"
          >
            {bn ? "আরও দেখুন" : "View More"}
          </Link>
        </div>
      </Container>

      {/* Video Lightbox Modal */}
      {activeVideo && activeVideo.youtubeId ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title[locale]}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-forest-ink/90 p-4 backdrop-blur-sm"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-[2px] bg-forest-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={() => setActiveVideo(null)}
              aria-label={bn ? "বন্ধ করুন" : "Close"}
              className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-[2px] bg-forest-ink/80 text-white backdrop-blur-xs transition-colors hover:bg-forest-deep"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>

            <div className="aspect-video w-full overflow-hidden rounded-[2px]">
              <iframe
                src={getYoutubeEmbedUrl(activeVideo.youtubeId, activeVideo.sourceUrl, true)}
                title={activeVideo.title[locale]}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="bn-heading text-lg text-white">
                  {activeVideo.title[locale]}
                </p>
                {activeVideo.sourceUrl ? (
                  <a
                    href={activeVideo.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold hover:underline"
                  >
                    <span>
                      {activeVideo.sourceLabel?.[locale] ??
                        (bn ? "উৎস দেখুন" : "View source")}
                    </span>
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
              {activeVideo.caption ? (
                <p className="bn mt-1.5 text-[13.5px] leading-relaxed text-[#b9c2b4]">
                  {activeVideo.caption[locale]}
                </p>
              ) : null}
              <p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-[#8fa389]">
                {formatDateShort(activeVideo.date, locale)}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
