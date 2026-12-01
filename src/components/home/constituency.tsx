import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { constituency } from "@/content/constituency";
import { Container } from "@/components/ui/layout";
import { ConstituencyAreaMap } from "@/components/shared/constituency-area-map";

/** Constituency overview: interactive map + structured priority cards. */
export function ConstituencySection({ locale }: { locale: Locale }) {
  const bn = locale === "bn";

  return (
    <section className="border-t border-line bg-offwhite/50 py-12 sm:py-16">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <h2 className="bn-heading text-2xl text-forest sm:text-3xl">
              {constituency.name[locale]}
              <span className="ml-2 font-normal text-muted text-lg sm:text-xl">
                ({constituency.upazilas.map((u) => u[locale]).join(" · ")})
              </span>
            </h2>
          </div>
          <Link
            href={localePath(locale, "/initiatives")}
            className="group inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-forest hover:text-forest-deep"
          >
            {bn ? "উন্নয়ন উদ্যোগসমূহ" : "View all initiatives"}
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Enhanced Priority Cards */}
          <div className="lg:col-span-7">
            <h3 className="bn-heading text-lg font-bold text-forest">
              {bn ? "মূল উন্নয়ন অগ্রাধিকারসমূহ" : "Core Development Priorities"}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {constituency.priorities.map((p) => (
                <div
                  key={p.id}
                  className="group flex flex-col justify-between rounded-[2px] border border-line bg-white p-4 shadow-2xs transition-all hover:border-forest/40 hover:shadow-xs"
                >
                  <h4 className="bn-heading text-[15px] font-bold leading-snug text-charcoal">
                    {p.title[locale]}
                  </h4>
                  <p className="bn mt-2 text-[12.5px] leading-relaxed text-muted line-clamp-2">
                    {p.body[locale]}
                  </p>
                </div>
              ))}
            </div>

            {/* Facebook Updates Widget (Below priorities, left side of map) */}
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="bn-heading text-sm font-bold uppercase tracking-[0.14em] text-forest">
                  {bn ? "ফেসবুক আপডেট" : "Facebook Updates"}
                </h3>
                <a
                  href="https://www.facebook.com/ducsuvpnur"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11.5px] font-semibold text-forest hover:underline"
                >
                  {bn ? "পেইজ দেখুন →" : "Visit Page →"}
                </a>
              </div>
              <div className="overflow-hidden rounded-[2px] border border-line bg-white shadow-2xs">
                <iframe
                  title={bn ? "নুরুল হক নুর ফেসবুক আপডেট" : "Nurul Haque Nur Facebook Updates"}
                  src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Fducsuvpnur&tabs=timeline&width=500&height=340&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true"
                  className="h-[340px] w-full border-0"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Map with interactive area selection */}
          <div className="flex flex-col justify-start lg:col-span-5">
            <ConstituencyAreaMap locale={locale} />
          </div>
        </div>
      </Container>
    </section>
  );
}
