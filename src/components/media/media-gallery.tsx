"use client";

import * as React from "react";
import Image from "next/image";
import {
  X,
  Camera,
  Play,
  Pause,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatDateShort } from "@/lib/format";
import { getCircularOffset } from "@/lib/carousel";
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
  const [activeImageIndex, setActiveImageIndex] = React.useState<number>(0);
  const [isAutoSlideActive, setIsAutoSlideActive] = React.useState<boolean>(true);
  const [feedbackIcon, setFeedbackIcon] = React.useState<"playing" | "paused" | null>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);

  const filtered = items.filter((i) => kind === "all" || i.kind === kind);

  const openItem = (item: MediaItem) => {
    setActive(item);
    setActiveImageIndex(0);
    setIsAutoSlideActive(true);
    setFeedbackIcon(null);
  };

  const allActiveImages = React.useMemo(() => {
    if (!active) return [];
    if (active.images && active.images.length > 0) return active.images;
    if (active.imageUrl) return [active.imageUrl];
    return [];
  }, [active]);

  const handlePrevImage = React.useCallback(() => {
    if (allActiveImages.length <= 1) return;
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : allActiveImages.length - 1));
  }, [allActiveImages.length]);

  const handleNextImage = React.useCallback(() => {
    if (allActiveImages.length <= 1) return;
    setActiveImageIndex((prev) => (prev < allActiveImages.length - 1 ? prev + 1 : 0));
  }, [allActiveImages.length]);

  // Tap photo to toggle play / pause: "tab korle tamby and tab korle abr colbe"
  const handleImageTap = React.useCallback(() => {
    if (allActiveImages.length <= 1) return;
    setIsAutoSlideActive((prev) => {
      const next = !prev;
      setFeedbackIcon(next ? "playing" : "paused");
      return next;
    });
  }, [allActiveImages.length]);

  // Hide feedback icon after 700ms
  React.useEffect(() => {
    if (!feedbackIcon) return;
    const t = setTimeout(() => setFeedbackIcon(null), 700);
    return () => clearTimeout(t);
  }, [feedbackIcon]);

  // 3-second automatic slide effect when multiple images are present
  React.useEffect(() => {
    if (!active || allActiveImages.length <= 1 || !isAutoSlideActive) return;

    const timer = setInterval(() => {
      setActiveImageIndex((prev) => (prev < allActiveImages.length - 1 ? prev + 1 : 0));
    }, 3000); // 3 seconds interval as requested

    return () => clearInterval(timer);
  }, [active, allActiveImages.length, isAutoSlideActive]);

  React.useEffect(() => {
    if (active) {
      closeRef.current?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setActive(null);
        } else if (e.key === "ArrowLeft") {
          handlePrevImage();
        } else if (e.key === "ArrowRight") {
          handleNextImage();
        } else if (e.key === " ") {
          e.preventDefault();
          handleImageTap();
        }
      };
      window.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
      return () => {
        window.removeEventListener("keydown", onKey);
        document.body.style.overflow = "";
      };
    }
  }, [active, handlePrevImage, handleNextImage, handleImageTap]);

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

  const currentDisplayImage = allActiveImages[activeImageIndex] ?? active?.imageUrl;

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
                onOpen={() => openItem(item)}
              />
            </li>
          ))}
        </ul>
      )}

      {/* Lightbox Modal: Video uses 16:9 player; Photos show pure natural-size photo / 3D slider with zero black side bars */}
      {active ? (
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
          ) : currentDisplayImage ? (
            <div
              className="relative flex w-full max-w-6xl items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Floating Close Button */}
              <button
                ref={closeRef}
                type="button"
                onClick={() => setActive(null)}
                aria-label={dict.common.close}
                className="fixed right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white shadow-lg backdrop-blur-md transition-all hover:border-gold hover:bg-forest hover:text-gold"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>

              {/* Floating Counter & Pause/Play Pill for Multi-Photo Albums */}
              {allActiveImages.length > 1 ? (
                <div className="fixed left-4 top-4 z-50 flex items-center gap-2 rounded-full border border-white/20 bg-black/70 px-3.5 py-1.5 shadow-lg backdrop-blur-md">
                  <span className="text-[12px] font-bold tracking-wide text-white">
                    {activeImageIndex + 1} / {allActiveImages.length}
                  </span>
                  <span className="h-3 w-px bg-white/25" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={handleImageTap}
                    aria-label={isAutoSlideActive ? "Pause auto-slide" : "Play auto-slide"}
                    className={`flex items-center justify-center transition-colors ${
                      isAutoSlideActive ? "text-gold hover:text-white" : "text-white/70 hover:text-white"
                    }`}
                  >
                    {isAutoSlideActive ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current" />
                    )}
                  </button>
                </div>
              ) : null}

              {/* Previous / Next Floating Controls */}
              {allActiveImages.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label={bn ? "পূর্ববর্তী ছবি" : "Previous photo"}
                    className="fixed left-3 top-1/2 z-50 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-gold hover:bg-forest hover:text-gold sm:left-6"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label={bn ? "পরবর্তী ছবি" : "Next photo"}
                    className="fixed right-3 top-1/2 z-50 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-gold hover:bg-forest hover:text-gold sm:right-6"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              ) : null}

              {/* 3D Natural-Size Photo Stage (Zero black side bars, photo only) */}
              {allActiveImages.length === 1 ? (
                <div className="relative flex items-center justify-center">
                  <Image
                    src={currentDisplayImage}
                    alt={active.title[locale]}
                    width={0}
                    height={0}
                    sizes="90vw"
                    unoptimized
                    style={{ width: "auto", height: "auto" }}
                    className="block max-h-[85vh] max-w-[90vw] rounded-2xl shadow-2xl"
                    priority
                  />
                </div>
              ) : (
                <div className="relative flex h-[78vh] w-full items-center justify-center">
                  {allActiveImages.map((imgUrl, idx) => {
                    const offset = getCircularOffset(idx, activeImageIndex, allActiveImages.length);
                    const isVisible = Math.abs(offset) <= 2;

                    let transformClass = "translate-x-0 scale-50 opacity-0 pointer-events-none z-0";
                    if (offset === 0) {
                      transformClass = "translate-x-0 scale-100 opacity-100 z-30 shadow-2xl";
                    } else if (offset === -1) {
                      transformClass =
                        "-translate-x-[28%] sm:-translate-x-[52%] scale-[0.82] opacity-90 z-20 shadow-xl brightness-75 hover:brightness-95";
                    } else if (offset === 1) {
                      transformClass =
                        "translate-x-[28%] sm:translate-x-[52%] scale-[0.82] opacity-90 z-20 shadow-xl brightness-75 hover:brightness-95";
                    } else if (offset === -2) {
                      transformClass =
                        "hidden md:block md:-translate-x-[92%] scale-[0.65] opacity-70 z-10 shadow-lg brightness-60 hover:brightness-85";
                    } else if (offset === 2) {
                      transformClass =
                        "hidden md:block md:translate-x-[92%] scale-[0.65] opacity-70 z-10 shadow-lg brightness-60 hover:brightness-85";
                    }

                    return (
                      <div
                        key={imgUrl + idx}
                        aria-hidden={!isVisible}
                        onClick={() => {
                          if (offset === 0) {
                            handleImageTap();
                          } else if (isVisible) {
                            setActiveImageIndex(idx);
                          }
                        }}
                        className={`absolute flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl transition-all duration-700 ease-out select-none ${transformClass}`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`${active.title[locale]} — ${idx + 1}`}
                          width={0}
                          height={0}
                          sizes="82vw"
                          unoptimized
                          style={{ width: "auto", height: "auto" }}
                          className="block max-h-[76vh] max-w-[82vw] sm:max-w-[70vw] rounded-2xl"
                          priority={offset === 0}
                        />
                      </div>
                    );
                  })}

                  {/* Instant Tap Feedback Icon */}
                  {feedbackIcon ? (
                    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center animate-out fade-out duration-700">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-black/70 text-gold shadow-xl backdrop-blur-md">
                        {feedbackIcon === "paused" ? (
                          <Pause className="h-7 w-7" />
                        ) : (
                          <Play className="ml-0.5 h-7 w-7 fill-current" />
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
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
