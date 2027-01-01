export type Scene = {
  n: string;
  label: string;
  en: string;
  ml?: string;
  photo: string;
  pos?: string;
};

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=75`;

/** Ten scenes × six seconds = the full passage from 2026 into 2027. */
export const SCENES: Scene[] = [
  {
    n: "01",
    label: "The Quiet Light",
    en: "Before the clock turns, let us pause and gather the quiet light of 2026.",
    ml: "2026-ന്റെ ഓർമ്മകളിലൂടെ ഒരു യാത്ര.",
    photo: img("1470071459604-3b5ec3a7fe05"),
    pos: "center 55%",
  },
  {
    n: "02",
    label: "Days & Seasons",
    en: "Some days arrived like loud celebrations; others slipped in like gentle rain.",
    photo: img("1428592953211-077101b2021b"),
    pos: "center 50%",
  },
  {
    n: "03",
    label: "Growth",
    en: "We learned what to hold onto, what to release, and how much stronger we grew in the quiet spaces.",
    photo: img("1441974231531-c6227db76b6e"),
    pos: "center 50%",
  },
  {
    n: "04",
    label: "Bonds",
    en: "In a crowded world, a few steady voices turned ordinary hours into lasting stories.",
    ml: "സൗഹൃദങ്ങളാണ് ഓരോ വർഷത്തിന്റെയും ജീവൻ.",
    photo: img("1511632765486-a01980e01a18"),
    pos: "center 45%",
  },
  {
    n: "05",
    label: "Small Joys",
    en: "Shared laughter, late-night talks, and small victories carried us further than we knew.",
    photo: img("1543269865-cbf427effbad"),
    pos: "center 40%",
  },
  {
    n: "06",
    label: "Resilience",
    en: "Even the heavy chapters left their mark of grace, teaching patience and hope.",
    photo: img("1464822759023-fed622ff2c3b"),
    pos: "center 55%",
  },
  {
    n: "07",
    label: "Gratitude",
    en: "Gratitude is the art of looking back and seeing how much good was already there.",
    photo: img("1470252649378-9c29740c9fa8"),
    pos: "center 55%",
  },
  {
    n: "08",
    label: "The Threshold",
    en: "Now the threshold opens—2026 bows out with gratitude, and 2027 waits with open hands.",
    photo: img("1504608524841-42fe6f032b4b"),
    pos: "center 45%",
  },
  {
    n: "09",
    label: "Anticipation",
    en: "New mornings, unwritten pages, and brighter horizons are drawing near.",
    photo: img("1507525428034-b723cf961d3e"),
    pos: "center 55%",
  },
  {
    n: "10",
    label: "Arrival",
    en: "Step forward into 2027—carrying the warmth forward.",
    ml: "പുതിയ വർഷത്തിലേക്ക് സ്വാഗതം!",
    photo: img("1498931299472-f7a63a5a1cfa"),
    pos: "center 40%",
  },
];

export const SCENE_MS = 6000;
export const TOTAL_MS = SCENE_MS * SCENES.length;
