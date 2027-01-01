/**
 * The attached blue "Happy New Year 2027" card, rebuilt as a deterministic
 * canvas painting so it can be exported at 1080×1350 (PNG) with the visitor's
 * bilingual message laid over the template.
 */

export const CARD_W = 1080;
export const CARD_H = 1350;

const BLUE = "#2e5be6";
const INK = "#0b1220";
const SLATE = "#344054";
const GREY = "#98a2b3";
const GRID = "#eef1f8";

export type CardData = {
  by: string;
  name: string;
  siteUrl: string;
};

export const EN_MESSAGE = (name: string, by: string) =>
  `New year, same great bond. Have an amazing 2027, ${name}! — ${by}`;

export const ML_MESSAGE = (name: string, by: string) =>
  `പുതിയ വർഷം, അതേ മികച്ച സൗഹൃദം. നിനക്ക് മനോഹരമായ ഒരു 2027 ആശംസിക്കുന്നു, ${name}! — ${by}`;

export const CTA = "Wish Your New Year To Your Best Friend";

export const shareMessage = (name: string, by: string, link: string) =>
  `${EN_MESSAGE(name, by)}\n\n${ML_MESSAGE(name, by)}\n\n${CTA} — ${link}`;

async function ensureFonts() {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  const wanted = [
    '800 200px Archivo',
    '700 78px Archivo',
    '600 22px Archivo',
    '500 26px Archivo',
    'italic 400 48px Fraunces',
    '400 40px "Noto Sans Malayalam"',
    '500 40px "Noto Sans Malayalam"',
  ];
  await Promise.all(
    wanted.map((f) =>
      document.fonts.load(f).catch(() => undefined),
    ),
  );
  await document.fonts.ready.catch(() => undefined);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lh: number,
) {
  let cursor = y;
  for (const l of lines) {
    ctx.fillText(l, x, cursor);
    cursor += lh;
  }
  return cursor;
}

export async function drawWishCard(
  canvas: HTMLCanvasElement,
  data: CardData,
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = CARD_W;
  canvas.height = CARD_H;
  await ensureFonts();

  const name = (data.name || "Friend").slice(0, 32);
  const by = (data.by || "A friend").slice(0, 28);

  // ---------- stock ----------
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // ---------- faint grid + diagonals ----------
  ctx.strokeStyle = GRID;
  ctx.lineWidth = 2;
  for (let x = 0; x <= CARD_W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CARD_H);
    ctx.stroke();
  }
  for (let y = 0; y <= CARD_H; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CARD_W, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "#e7ecf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-60, 250);
  ctx.lineTo(CARD_W + 60, 60);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-60, 1130);
  ctx.lineTo(CARD_W + 60, 950);
  ctx.stroke();

  // ---------- soft blue blob behind the lockup ----------
  const blob = ctx.createRadialGradient(150, 300, 8, 150, 300, 210);
  blob.addColorStop(0, "rgba(124,155,251,0.55)");
  blob.addColorStop(1, "rgba(124,155,251,0)");
  ctx.fillStyle = blob;
  ctx.beginPath();
  ctx.arc(150, 300, 210, 0, Math.PI * 2);
  ctx.fill();

  // ---------- the dial ----------
  const cx = 800;
  const cy = 660;
  const R = 300;
  const dial = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  dial.addColorStop(0, "#cdd7fe");
  dial.addColorStop(0.42, "#7c9bfb");
  dial.addColorStop(1, "#2e5be6");
  ctx.strokeStyle = dial;
  ctx.lineWidth = 74;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, R, -1.99, 1.99);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 58px Archivo, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const dialNums: [number, string][] = [
    [-1.32, "5"],
    [-0.66, "6"],
    [0.66, "8"],
    [1.32, "9"],
  ];
  for (const [a, label] of dialNums) {
    ctx.fillText(label, cx + Math.cos(a) * R, cy + Math.sin(a) * R);
  }

  // ---------- Happy New Year lockup ----------
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = "700 80px Archivo, sans-serif";
  ctx.fillStyle = INK;
  ctx.fillText("Happy", 92, 306);
  ctx.fillStyle = BLUE;
  ctx.fillText("New", 92, 402);
  const newWidth = ctx.measureText("New ").width;
  ctx.fillStyle = INK;
  ctx.fillText("Year", 92 + newWidth, 402);

  // ---------- 202|7 plate ----------
  ctx.save();
  ctx.shadowColor = "rgba(16,24,40,0.18)";
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, 132, 452, 800, 250, 54);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = BLUE;
  ctx.font = "800 200px Archivo, sans-serif";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("202", 178, 648);

  ctx.fillStyle = BLUE;
  roundRect(ctx, 604, 478, 300, 200, 46);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 168px Archivo, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("7", 754, 584);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // ---------- the wish ----------
  // The measure stays clear of the dial's lower arc (x < 640) and the type
  // scales itself down until the bilingual block fits above the footer rule.
  const left = 92;
  const maxW = 520;
  const startY = 766;
  const available = 1246 - startY;
  const en = EN_MESSAGE(name, by);
  const ml = ML_MESSAGE(name, by);

  let enSize = 46;
  let mlSize = 38;
  let enLines: string[] = [];
  let mlLines: string[] = [];
  for (let i = 0; i < 6; i++) {
    ctx.font = `italic 400 ${enSize}px Fraunces, Georgia, serif`;
    enLines = wrap(ctx, en, maxW);
    ctx.font = `400 ${mlSize}px "Noto Sans Malayalam", sans-serif`;
    mlLines = wrap(ctx, ml, maxW);
    const total =
      enLines.length * enSize * 1.32 + 46 + mlLines.length * mlSize * 1.42;
    if (total <= available) break;
    const k = Math.max(0.74, available / total);
    enSize *= k;
    mlSize *= k;
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;
  ctx.font = `italic 400 ${enSize}px Fraunces, Georgia, serif`;
  let y = drawLines(ctx, enLines, left, startY, enSize * 1.32);

  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(left, y + 4);
  ctx.lineTo(left + 110, y + 4);
  ctx.stroke();

  ctx.fillStyle = SLATE;
  ctx.font = `400 ${mlSize}px "Noto Sans Malayalam", sans-serif`;
  y = drawLines(ctx, mlLines, left, y + 42, mlSize * 1.42);

  // ---------- footer: template signature + CTA ----------
  ctx.strokeStyle = "#e4e9f5";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(left, 1256);
  ctx.lineTo(CARD_W - left, 1256);
  ctx.stroke();

  ctx.fillStyle = BLUE;
  ctx.font = "700 21px Archivo, sans-serif";
  const cta = CTA.toUpperCase();
  // manual letter-spacing for the tracked micro-caps line
  let x = left;
  for (const ch of cta) {
    ctx.fillText(ch, x, 1306);
    x += ctx.measureText(ch).width + 2.6;
  }

  ctx.fillStyle = GREY;
  ctx.font = "500 21px Archivo, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(data.siteUrl.replace(/^https?:\/\//, ""), CARD_W - left, 1306);
  ctx.textAlign = "left";
}

export function cardToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("no blob"))),
      "image/png",
      1,
    );
  });
}
