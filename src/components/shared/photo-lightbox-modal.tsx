"use client";

import * as React from "react";
import Image from "next/image";
import { X, Play, Pause, ChevronLeft, ChevronRight } from "lucide-react";
import { getCircularOffset } from "@/lib/carousel";

export interface LightboxPhoto {
  src: string;
  alt: string;
}

export interface PhotoLightboxModalProps {
  photos: LightboxPhoto[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  closeLabel: string;
  prevLabel: string;
  nextLabel: string;
  ariaLabel: string;
}

function PhotoLightboxInner({
  photos,
  initialIndex = 0,
  onClose,
  closeLabel,
  prevLabel,
  nextLabel,
  ariaLabel,
}: Omit<PhotoLightboxModalProps, "isOpen">) {
  const total = photos.length;
  const safeInitial = total > 0 ? ((initialIndex % total) + total) % total : 0;
  const [activeIndex, setActiveIndex] = React.useState(safeInitial);
  const [isAutoSlideActive, setIsAutoSlideActive] = React.useState(true);
  const [feedbackIcon, setFeedbackIcon] = React.useState<"playing" | "paused" | null>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const touchStartX = React.useRef<number | null>(null);

  const handlePrev = React.useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  }, [total]);

  const handleNext = React.useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
  }, [total]);

  const handleToggleAutoSlide = React.useCallback(() => {
    if (total <= 1) return;
    setIsAutoSlideActive((prev) => {
      const next = !prev;
      setFeedbackIcon(next ? "playing" : "paused");
      return next;
    });
  }, [total]);

  React.useEffect(() => {
    if (!feedbackIcon) return;
    const t = setTimeout(() => setFeedbackIcon(null), 700);
    return () => clearTimeout(t);
  }, [feedbackIcon]);

  React.useEffect(() => {
    if (total <= 1 || !isAutoSlideActive) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
    }, 3000);
    return () => clearInterval(timer);
  }, [total, isAutoSlideActive]);

  React.useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === " " && total > 1) {
        e.preventDefault();
        handleToggleAutoSlide();
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, handlePrev, handleNext, handleToggleAutoSlide, total]);

  const currentPhoto = photos[activeIndex] ?? photos[0];
  if (!currentPhoto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-6xl items-center justify-center"
        onClick={(e) => e.stopPropagation()}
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
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="fixed right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white shadow-lg backdrop-blur-md transition-all hover:border-gold hover:bg-forest hover:text-gold"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>

        {total > 1 ? (
          <div className="fixed left-4 top-4 z-50 flex items-center gap-2 rounded-full border border-white/20 bg-black/70 px-3.5 py-1.5 shadow-lg backdrop-blur-md">
            <span className="text-[12px] font-bold tracking-wide text-white">
              {activeIndex + 1} / {total}
            </span>
            <span className="h-3 w-px bg-white/25" aria-hidden="true" />
            <button
              type="button"
              onClick={handleToggleAutoSlide}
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

        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={prevLabel}
              className="fixed left-3 top-1/2 z-50 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-gold hover:bg-forest hover:text-gold sm:left-6"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={nextLabel}
              className="fixed right-3 top-1/2 z-50 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-gold hover:bg-forest hover:text-gold sm:right-6"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        ) : null}

        {total === 1 ? (
          <div className="relative flex items-center justify-center">
            <Image
              src={currentPhoto.src}
              alt={currentPhoto.alt}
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
            {photos.map((photo, idx) => {
              const offset = getCircularOffset(idx, activeIndex, total);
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
                  key={`${photo.src}-${idx}`}
                  aria-hidden={!isVisible}
                  onClick={() => {
                    if (offset === 0) {
                      handleToggleAutoSlide();
                    } else if (isVisible) {
                      setActiveIndex(idx);
                    }
                  }}
                  className={`absolute flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl transition-all duration-700 ease-out select-none ${transformClass}`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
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
    </div>
  );
}

/**
 * Full-screen natural-aspect photo lightbox with 3D coverflow slider,
 * auto-slide toggle, touch swipe, and keyboard navigation.
 */
export function PhotoLightboxModal({ isOpen, ...props }: PhotoLightboxModalProps) {
  if (!isOpen || props.photos.length === 0) return null;
  return <PhotoLightboxInner {...props} />;
}
