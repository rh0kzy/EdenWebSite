import { createContext, useContext } from "react";

export const families = ["Women", "Men", "Mixte"] as const;
export type Gender = (typeof families)[number];
export const tiers = ["x1.5", "x2", "x4", "x5"] as const;
export type Perfume = {
  reference: string;
  name: string;
  brand: string;
  gender: Gender;
  multiplier?: (typeof tiers)[number];
  image?: string;
  is_available: boolean;
  description?: string;
};
export type Brand = { name: string; logo?: string };
export type EventRecord = { date: Date; action: string; item: string };
export const samples: Perfume[] = [
  { reference: "6104", name: "Aventus", brand: "Creed", gender: "Men" },
  {
    reference: "4308",
    name: "Baccarat Rouge",
    brand: "Kurkidjian",
    gender: "Mixte",
    multiplier: "x2",
  },
  { reference: "4206", name: "Lost Cherry", brand: "Tom Ford", gender: "Mixte", multiplier: "x2" },
  {
    reference: "4502",
    name: "Black Afgano",
    brand: "Nasomatto",
    gender: "Mixte",
    multiplier: "x5",
  },
  { reference: "2603", name: "Libre", brand: "Yves Saint Laurent", gender: "Women" },
  { reference: "5205", name: "Sauvage", brand: "Dior", gender: "Men" },
  { reference: "4609", name: "1 Million", brand: "Paco Rabbane", gender: "Men" },
  { reference: "5401", name: "Black Orchid", brand: "Tom Ford", gender: "Men" },
  { reference: "1410", name: "Bright Crystal", brand: "Versace", gender: "Women" },
  {
    reference: "3610",
    name: "Afternoon Swim",
    brand: "Luis Vuitton",
    gender: "Mixte",
    multiplier: "x2",
  },
  { reference: "2403", name: "اميرة العرب", brand: "Lataffa", gender: "Women" },
  { reference: "3104", name: "Alien", brand: "Thierry Mugler", gender: "Women", multiplier: "x2" },
].map((p) => ({ ...p, image: `/images/${p.reference}.webp`, is_available: true }) as Perfume);
export const initialBrands: Brand[] = [
  ...new Set([
    "Dior",
    "Chanel",
    "Tom Ford",
    "Creed",
    "Xerjoff",
    "Mancera",
    "Kurkidjian",
    "Luis Vuitton",
    "Lataffa",
    "Yves Saint Laurent",
    "Gucci",
    "Versace",
    "Armani",
    "Givenchy",
    "Lancome",
    "Guerlain",
    "Burberry",
    "Hugo Boss",
    ...samples.map((p) => p.brand),
  ]),
].map((name) => ({ name }));

export const languages = ["EN", "FR", "AR"] as const;
export type Language = (typeof languages)[number];
export const familyName = (gender: Gender, language: Language = "EN") =>
  ({
    Women: { EN: "Women", FR: "Femme", AR: "نسائي" },
    Men: { EN: "Men", FR: "Homme", AR: "رجالي" },
    Mixte: { EN: "Unisex", FR: "Mixte", AR: "للجنسين" },
  })[gender][language];
export const familyURL = (gender: Gender) => `/catalog?family=${familyName(gender)}`;
export const brandURL = (brand: string) => `/catalog?brand=${encodeURIComponent(brand)}`;
export const address = "Q354+C5M, Place du 1er Mai, Sidi M'Hamed 16000, Algiers, Algeria";
export const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
export const hours = "Saturday–Thursday 9:00–19:00, Friday closed.";
export const email = "eden.parfum@yahoo.fr";
export function whatsapp(p?: Perfume, message?: string) {
  const text = p
    ? `Hello EDEN PARFUM, I'm interested in ${p.name} (ref. ${p.reference}) — is it available?`
    : message;
  return "https://wa.me/213661808980" + (text ? `?text=${encodeURIComponent(text)}` : "");
}
export const normalize = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/^#/, "").trim();
export function matches(p: Perfume, query: string, brand = "", family = "") {
  return (
    (!brand || p.brand === brand) &&
    (!family || p.gender === family) &&
    [p.name, p.brand, p.reference].some((field) => normalize(field).includes(normalize(query)))
  );
}
export const Eden = createContext<{
  perfumes: Perfume[];
  brands: Brand[];
  activity: EventRecord[];
  setPerfumes: (items: Perfume[]) => void;
  setBrands: (items: Brand[]) => void;
  log: (action: string, item: string) => void;
  notify: (message: string) => void;
  lang: Language;
  setLang: (language: Language) => void;
  t: (en: string, fr: string, ar: string) => string;
  count: (gender?: Gender) => number;
  houseCount: number;
}>(null!);
export const useEden = () => useContext(Eden);
