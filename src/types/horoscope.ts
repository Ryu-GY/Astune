export type DailyHoroscope = {
  date: string;
  timeZone: "Asia/Seoul";
  refreshAt: string;
  star: { hipId: number; name: string; constellationKo: string; illustrationSrc: string | null; planetsKo: string[] };
  ruler: { id: string; name: string; weekday: string; domain: string };
  bond: "kin" | "friend" | "enemy" | "neutral";
  mood: string;
  keyword: string;
  title: string;
  summary: string;
  sections: { id: "love" | "work" | "money"; title: string; body: string }[];
  action: string;
  lucky: { color: string; colorHex: string; number: number };
};

export type HoroscopeStar = { hipId: number; name: string; constellationKo: string };
