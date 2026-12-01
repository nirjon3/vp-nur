/**
 * Verified public contact details of Nurul Haque Nur (VP Nur).
 */
export interface ContactInfo {
  officeAddress: { bn: string; en: string } | null;
  phone: string | null;
  email: string | null;
  officeHours: { bn: string; en: string } | null;
  mapEmbedUrl: string | null;
  mapLink: string | null;
  socials: { id: string; label: string; url: string | null }[];
}

export const contactInfo: ContactInfo = {
  officeAddress: {
    bn: "প্রবাসী কল্যাণ ভবন (লেভেল ৭), ৭১–৭২ পুরাতন এলিফ্যান্ট রোড, ইস্কাটন গার্ডেন, রমনা, ঢাকা–১০০০",
    en: "Probashi Kallyan Bhaban (Level 7), 71–72 Old Elephant Road, Eskaton Garden, Ramna, Dhaka-1000",
  },
  phone: "+880 2-48317711",
  email: "minister@probashi.gov.bd",
  officeHours: {
    bn: "রবিবার থেকে বৃহস্পতিবার: সকাল ৯:০০ — বিকাল ৫:০০ (সরকারি ছুটির দিন ব্যতীত)",
    en: "Sunday to Thursday: 9:00 AM — 5:00 PM (Closed on public holidays)",
  },
  mapEmbedUrl:
    "https://www.google.com/maps?q=Probashi+Kallyan+Bhaban,+71-72,+Eskaton+Garden,+Old+Elephant+Rd,+Dhaka+1000&ll=23.7448206,90.4016953&z=17&output=embed",
  mapLink: "https://maps.app.goo.gl/JHGKm7AMUgGxeA487",
  socials: [
    {
      id: "facebook",
      label: "Facebook",
      url: "https://www.facebook.com/ducsuvpnur",
    },
    {
      id: "youtube",
      label: "YouTube",
      url: "https://www.youtube.com/@vpnurulhaquenur",
    },
    {
      id: "x",
      label: "X (Twitter)",
      url: "https://x.com/NurulHaqueNur2?t=f8wBv3T9zE0Ev42jpopCoQ&s=09",
    },
    {
      id: "instagram",
      label: "Instagram",
      url: "https://www.instagram.com/nurul.haque_nur?igsh=MTZxenNqamlyNWRsdg%3D%3D",
    },
    {
      id: "wikipedia",
      label: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Nurul_Haque_Nur",
    },
  ],
};
