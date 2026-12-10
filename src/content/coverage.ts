/**
 * Coverage proof, one entry per race (a stand-in until the Phase 2 events/event_stats tables).
 * Video view counts are owner-supplied from his Instagram/TikTok/YouTube analytics (see docs/decisions.md).
 * Last Soul English stream views read from the rappid. YouTube video page on 2026-11-24.
 */
export type PlatformViews = { instagram?: number; tiktok?: number; youtube?: number };
export type Photo = { src: string; alt: string; width: number; height: number };

export type CoverageVideo = { label: string; detail: string; views: PlatformViews };
export type CoverageEvent = {
  slug: string;
  name: string;
  when: string;
  where: string;
  role: string;
  /** Paragraphs in Diggs's voice. */
  story: string[];
  photo: Photo;
  /** Race logo for the "Live stream commentator for" strip; the name shows until one is added. */
  logo?: Photo;
  gallery?: Photo[];
  stream?: {
    /** e.g. "English stream", "live stream" */
    name: string;
    views: number;
    hours?: number;
    /** Roughly how many of those hours Diggs was on the mic. */
    onAirHours?: number;
    url?: string;
    linkLabel?: string;
    peakViewers?: number;
    /** Typical concurrent viewers, e.g. "1.5K–2K" */
    typicalViewers?: string;
  };
  videos: CoverageVideo[];
  asOf: string;
};

export const totalViews = (v: PlatformViews) => (v.instagram ?? 0) + (v.tiktok ?? 0) + (v.youtube ?? 0);
export const eventVideoViews = (e: CoverageEvent) => e.videos.reduce((n, v) => n + totalViews(v.views), 0);

/** Owner-supplied 2026-12-10. */
export const longhorn: CoverageEvent = {
  slug: "longhorn-last-stand",
  name: "Longhorn Last Stand",
  when: "December 5, 2026",
  where: "Dripping Springs, Texas",
  role: "live stream commentator",
  story: [
    "I called the Longhorn Last Stand live from the booth, longhorn skull on the wall and a rotating crew on the mics beside me.",
    "Before the start I put out a 40-minute YouTube breakdown of who was in the field, then ran hype videos into race day and live updates all the way through.",
  ],
  photo: {
    src: "/images/diggs/longhorn-booth-trio.jpg",
    alt: "Diggs and two co-commentators smiling in the Longhorn Last Stand broadcast booth, a longhorn skull on the wall behind them",
    width: 1200,
    height: 1600,
  },
  // Owner-supplied 2026-12-10 from YouTube analytics.
  stream: { name: "live stream", views: 260_000, hours: 62, onAirHours: 42, peakViewers: 7_000, typicalViewers: "1.5K–2K" },
  gallery: [
    {
      src: "/images/diggs/longhorn-booth-sign.jpg",
      alt: "Diggs and a co-commentator in headsets at the wooden Longhorn Last Stand booth",
      width: 843,
      height: 1500,
    },
    {
      src: "/images/diggs/longhorn-booth-selfie.jpg",
      alt: "Selfie of Diggs with two others in headsets inside the broadcast booth",
      width: 843,
      height: 1500,
    },
    {
      src: "/images/diggs/longhorn-gate-sunset.jpg",
      alt: "The Longhorn Last Stand ranch gate at sunset, a runner walking underneath",
      width: 843,
      height: 1500,
    },
  ],
  videos: [
    { label: "Roster breakdown", detail: "40-minute YouTube video on who was in the race", views: { youtube: 18_000 } },
    { label: "Hype videos", detail: "Before the race: who to watch and why it matters", views: { instagram: 263_000, tiktok: 37_000 } },
    { label: "Live race updates", detail: "During the race, as it happened", views: { instagram: 420_000, tiktok: 39_000 } },
  ],
  asOf: "December 10, 2026",
};

/** Owner-supplied 2026-11-24. */
export const lastSoul: CoverageEvent = {
  slug: "last-soul-ultra",
  name: "Last Soul Ultra",
  when: "August 14–18, 2026",
  where: "Fürstenau, Germany",
  role: "English broadcast commentator",
  story: [
    "I was the English broadcast commentator for Last Soul, a backyard ultra run like a live sports broadcast. Mark Dowdle won after 94 hours: 94 yards, about 630 km.",
    "Around the broadcast I covered the race on my own channels: hype videos before the start, live updates while it happened, and recaps after.",
  ],
  photo: {
    src: "/images/diggs/last-soul-broadcast-desk.jpg",
    alt: "Diggs on the English broadcast desk at Last Soul Ultra, headset on, with the live race scoreboard behind him",
    width: 1320,
    height: 752,
  },
  stream: {
    name: "English stream",
    views: 1_000_000, // "1M+" (1,007,373 on 2026-11-24)
    hours: 100,
    onAirHours: 52, // owner-supplied 2026-12-10, "probably"
    url: "https://www.youtube.com/watch?v=E5o4pTPZmPs",
    linkLabel: "Watch the English stream",
  },
  videos: [
    { label: "Hype videos", detail: "Before the race: who to watch and why it matters", views: { instagram: 388_000, tiktok: 105_000 } },
    { label: "Live race updates", detail: "During the race, as it happened", views: { instagram: 555_000, tiktok: 505_000 } },
    { label: "Post-race recaps", detail: "How it played out", views: { instagram: 170_000, tiktok: 125_000 } },
  ],
  asOf: "November 24, 2026",
};

/** Newest first. */
export const events: CoverageEvent[] = [longhorn, lastSoul];
export const allCoverageViews = events.reduce((n, e) => n + eventVideoViews(e), 0);
export const allStreamViews = events.reduce((n, e) => n + (e.stream?.views ?? 0), 0);
export const allOnAirHours = events.reduce((n, e) => n + (e.stream?.onAirHours ?? 0), 0);

/** Owner-supplied 2026-12-10. Date and place to add once confirmed. */
export const nextUp: { name: string; when?: string; where?: string } = { name: "Matt Johnson's 23 Ranch" };
