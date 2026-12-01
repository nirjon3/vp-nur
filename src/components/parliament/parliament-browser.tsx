"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Play, ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatDateShort } from "@/lib/format";
import { getYoutubeEmbedUrl } from "@/lib/youtube";
import type { ParliamentActivity, ParliamentCategory } from "@/types/content";

const PAGE_SIZE = 6;

const categoryInfo: Record<
  ParliamentCategory,
  {
    label: { bn: string; en: string };
    badgeClass: string;
  }
> = {
  speech: {
    label: { bn: "বক্তব্য ও ভাষণ", en: "Speech & Debate" },
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-300",
  },
  question: {
    label: { bn: "সংসদীয় প্রশ্নোত্তর", en: "Parliamentary Q&A" },
    badgeClass: "bg-blue-50 text-blue-800 border-blue-300",
  },
  bill: {
    label: { bn: "বিল ও প্রস্তাবনা", en: "Bills & Motions" },
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
  },
  committee: {
    label: { bn: "স্থায়ী কমিটি বৈঠক", en: "Standing Committee" },
    badgeClass: "bg-purple-50 text-purple-800 border-purple-300",
  },
  responsibility: {
    label: { bn: "দাপ্তরিক প্রতিবেদন", en: "Official Report" },
    badgeClass: "bg-teal-50 text-teal-800 border-teal-300",
  },
};

export function ParliamentBrowser({
  items,
  locale,
}: {
  items: ParliamentActivity[];
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const bn = locale === "bn";
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<ParliamentCategory | "all">("all");
  const [page, setPage] = React.useState(1);
  const [playingSlug, setPlayingSlug] = React.useState<string | null>(null);

  // Dynamic counts for each category
  const counts = React.useMemo(() => {
    const c: Record<string, number> = { all: items.length };
    items.forEach((item) => {
      c[item.category] = (c[item.category] || 0) + 1;
    });
    return c;
  }, [items]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => (category === "all" ? true : i.category === category))
      .filter((i) => {
        if (!q) return true;
        const haystack = [
          i.title.bn,
          i.title.en,
          i.excerpt.bn,
          i.excerpt.en,
          ...i.body.flatMap((p) => [p.bn, p.en]),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [items, query, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  // Reset to page 1 whenever the filter changes
  const [prevFilter, setPrevFilter] = React.useState(`${query}|${category}`);
  const filterKey = `${query}|${category}`;
  if (prevFilter !== filterKey) {
    setPrevFilter(filterKey);
    setPage(1);
  }

  const categories = React.useMemo<(ParliamentCategory | "all")[]>(() => {
    const ordered: ParliamentCategory[] = [
      "speech",
      "question",
      "bill",
      "committee",
      "responsibility",
    ];
    return ["all", ...ordered.filter((c) => (counts[c] || 0) > 0)];
  }, [counts]);

  return (
    <div>
      {/* Search and Category Filter Controls */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full max-w-md">
          <span className="sr-only">{dict.common.search}</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              bn
                ? "আইন, বক্তব্য, প্রশ্ন বা কার্যবিবরণী খুঁজুন…"
                : "Search speeches, bills, questions or records…"
            }
            className="h-11 w-full rounded-[2px] border border-line-strong bg-white pl-10 pr-4 text-[14.5px] text-charcoal placeholder:text-muted focus:border-forest focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-forest shadow-2xs"
          />
        </label>

        {/* Clean Filter Pills with Counts (No category icons) */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={bn ? "ধরন অনুযায়ী ফিল্টার" : "Filter by type"}
        >
          {categories.map((c) => {
            const isSelected = category === c;
            const count = counts[c] || 0;
            const label =
              c === "all" ? (bn ? "সব কার্যক্রম" : "All Records") : categoryInfo[c].label[locale];

            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 sm:px-3.5 text-[11.5px] sm:text-[12.5px] font-semibold transition-all shadow-2xs ${
                  isSelected
                    ? "border-forest bg-forest text-gold"
                    : "border-line-strong bg-white text-body hover:border-forest hover:text-forest"
                }`}
              >
                <span>{label}</span>
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10.5px] font-bold ${
                    isSelected ? "bg-forest-deep text-gold" : "bg-line text-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered Result Counter */}
      <div className="mt-6 flex items-center justify-between border-b border-line pb-3 text-[12.5px] text-muted">
        <p>
          {bn
            ? `মোট ${filtered.length}টি সংসদীয় কার্যক্রম পাওয়া গেছে`
            : `Found ${filtered.length} parliamentary records`}
        </p>
      </div>

      {/* Clean Institutional Card Grid */}
      {pageItems.length === 0 ? (
        <div className="mt-12 rounded-[2px] border border-dashed border-line-strong bg-offwhite p-12 text-center text-muted">
          <p className="text-[15px] font-semibold text-charcoal">
            {dict.common.noResults}
          </p>
          <p className="mt-1 text-[13px]">
            {bn
              ? "অনুসন্ধান শব্দ পরিবর্তন করে আবার চেষ্টা করুন।"
              : "Try adjusting your search query or filters."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:gap-6">
          {pageItems.map((item) => {
            const info = categoryInfo[item.category];
            const isPlaying = playingSlug === item.slug;

            return (
              <article
                key={item.slug}
                className="group relative overflow-hidden rounded-xl border border-line bg-white p-5 sm:p-7 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-md"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1">
                    {/* Meta bar: Category Badge + Session Tag + Date */}
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <span
                        className={`inline-flex items-center rounded-[2px] border px-2.5 py-0.5 text-[11.5px] font-semibold ${info.badgeClass}`}
                      >
                        {info.label[locale]}
                      </span>
                      {item.session && (
                        <>
                          <span className="text-muted/40">•</span>
                          <span className="text-[12px] font-semibold text-forest">
                            {item.session[locale]}
                          </span>
                        </>
                      )}
                      <span className="text-muted/40">•</span>
                      <time
                        dateTime={item.date}
                        className="text-[12px] font-medium text-muted"
                      >
                        {formatDateShort(item.date, locale)}
                      </time>
                    </div>

                    {/* Title */}
                    <h2 className="bn-heading mt-3 text-[18px] font-bold leading-snug text-forest transition-colors group-hover:text-forest-deep sm:text-[20px]">
                      <Link
                        href={localePath(locale, `/parliament/${item.slug}`)}
                        className="focus:outline-none"
                      >
                        {item.title[locale]}
                      </Link>
                    </h2>

                    {/* Excerpt */}
                    <p className="bn mt-2 text-[14.5px] leading-relaxed text-body">
                      {item.excerpt[locale]}
                    </p>

                    {/* Embedded Video Player (when attached) */}
                    {item.youtubeId ? (
                      <div className="mt-4 max-w-xl overflow-hidden rounded-lg border border-line bg-black shadow-xs">
                        {isPlaying ? (
                          <div className="aspect-video w-full">
                            <iframe
                              src={getYoutubeEmbedUrl(item.youtubeId, item.videoUrl, true)}
                              title={item.title[locale]}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="h-full w-full border-0"
                            />
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPlayingSlug(item.slug)}
                            aria-label={bn ? `ভিডিও দেখুন: ${item.title.bn}` : `Play video: ${item.title.en}`}
                            className="group/vid relative block aspect-video w-full overflow-hidden text-left"
                          >
                            <Image
                              src={`https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`}
                              alt={item.title[locale]}
                              fill
                              unoptimized
                              className="object-cover transition-transform duration-300 group-hover/vid:scale-103"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors group-hover/vid:bg-black/20">
                              <span className="flex h-13 w-13 items-center justify-center rounded-full bg-forest text-white shadow-lg ring-2 ring-gold transition-transform group-hover/vid:scale-110">
                                <Play className="ml-0.5 h-5 w-5 fill-current" />
                              </span>
                            </div>
                          </button>
                        )}
                      </div>
                    ) : null}
                  </div>

                  {/* Right Action Link */}
                  <div className="lg:self-center shrink-0">
                    <Link
                      href={localePath(locale, `/parliament/${item.slug}`)}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-forest/20 bg-forest/5 px-3.5 py-2 text-[12.5px] font-bold text-forest transition-all group-hover:border-forest group-hover:bg-forest group-hover:text-white"
                    >
                      <span>{bn ? "কার্যবিবরণী দেখুন" : "View Record"}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 ? (
        <nav
          aria-label="Pagination"
          className="mt-8 flex items-center justify-between border-t border-line pt-6"
        >
          <p className="text-[12.5px] text-muted">
            {dict.common.page} {current} {dict.common.of} {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={current === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-10 rounded-[2px] border border-line-strong px-4 text-[13px] font-semibold text-body transition-colors hover:border-forest hover:text-forest disabled:opacity-40"
            >
              {dict.common.previous}
            </button>
            <button
              type="button"
              disabled={current === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-10 rounded-[2px] border border-line-strong px-4 text-[13px] font-semibold text-body transition-colors hover:border-forest hover:text-forest disabled:opacity-40"
            >
              {dict.common.next}
            </button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
