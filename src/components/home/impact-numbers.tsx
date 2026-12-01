import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { Container } from "@/components/ui/layout";

export function ImpactNumbers({ locale }: { locale: Locale }) {
  const bn = locale === "bn";

  const stats = [
    {
      value: bn ? "প্রতিমন্ত্রী" : "State Minister",
      label: bn ? "প্রবাসী কল্যাণ মন্ত্রণালয়" : "Expatriates' Welfare Ministry",
      detail: bn
        ? "গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের নির্বাহী দায়িত্ব"
        : "Executive portfolio, Government of Bangladesh",
      href: "/about",
    },
    {
      value: bn ? "পটুয়াখালী-৩" : "Patuakhali 3",
      label: bn ? "সংসদীয় নির্বাচনী আসন" : "Parliamentary Constituency",
      detail: bn ? "গলাচিপা ও দশমিনা" : "Galachipa · Dashmina",
      href: "/initiatives",
    },
    {
      value: bn ? "ঐতিহাসিক ছাত্র নেতৃত্ব" : "Historic Student Leadership",
      label: bn ? "ডাকসু সহ-সভাপতি (২০১৯)" : "DUCSU Vice President (2019)",
      detail: bn ? "ঢাকা বিশ্ববিদ্যালয়" : "University of Dhaka",
      href: "/about",
    },
    {
      value: bn ? "নাগরিক ও প্রবাসী সেবা" : "Citizen & Diaspora Service",
      label: bn ? "সরাসরি সহায়তা ও সেবা" : "Direct Support & Assistance",
      detail: bn
        ? "অনলাইন আবেদনপত্র ও সার্বক্ষণিক ট্র্যাকিং"
        : "Online submission & status tracking",
      href: "/services",
    },
  ];

  return (
    <section className="border-b border-line bg-white py-10 sm:py-14">
      <Container>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Link
              key={i}
              href={localePath(locale, stat.href)}
              className="group flex flex-col justify-start rounded-xl border border-line bg-gradient-to-br from-white to-[#fbfdfa] p-4 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/60 hover:bg-white hover:shadow-md shadow-2xs"
            >
              <span className="bn-heading text-[16px] sm:text-[18px] lg:text-[19px] font-bold leading-snug text-gold-deep">
                {stat.value}
              </span>

              <h3 className="bn-heading mt-2 sm:mt-2.5 text-[13.5px] sm:text-[15px] font-bold text-forest leading-snug">
                {stat.label}
              </h3>

              <p className="bn mt-1.5 text-[12px] sm:text-[13px] leading-relaxed text-muted">
                {stat.detail}
              </p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
