/**
 * The attached 2027 poster mark, redrawn as real vector artwork:
 * quadrant-blocked geometric numerals, foil fireworks and four-point
 * sparkles on cream stock. Scales to any size, prints, and recolours.
 */

type Props = {
  className?: string;
  showPlate?: boolean;
  plateTone?: "cream" | "gold";
  title?: string;
};

const FOREST = "#14503b";
const CREAM = "#f4ebdc";
const CREAM_DEEP = "#e7d8be";
const GOLD = "#c79a3c";
const GOLD_LT = "#efd79a";

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type BurstProps = {
  cx: number;
  cy: number;
  r: number;
  rays?: number;
  seed: number;
  a?: string;
  b?: string;
};

function Burst({ cx, cy, r, rays = 15, seed, a = GOLD, b = FOREST }: BurstProps) {
  const rand = seeded(seed);
  const items = Array.from({ length: rays }, (_, i) => {
    const angle = (i / rays) * Math.PI * 2 + rand() * 0.16;
    const len = r * (0.55 + rand() * 0.45);
    return {
      x2: cx + Math.cos(angle) * len,
      y2: cy + Math.sin(angle) * len,
      color: i % 3 === 0 ? b : a,
      tip: rand() > 0.55,
      tx: cx + Math.cos(angle) * (len + 5),
      ty: cy + Math.sin(angle) * (len + 5),
    };
  });
  return (
    <g>
      {items.map((it, i) => (
        <g key={i}>
          <line
            x1={cx}
            y1={cy}
            x2={it.x2}
            y2={it.y2}
            stroke={it.color}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {it.tip && (
            <circle cx={it.tx} cy={it.ty} r={2.4} fill={it.color} />
          )}
        </g>
      ))}
    </g>
  );
}

function Sparkle({
  cx,
  cy,
  r,
  fill = GOLD,
  opacity = 1,
}: {
  cx: number;
  cy: number;
  r: number;
  fill?: string;
  opacity?: number;
}) {
  // concave four-point star
  const d =
    "M 0 -1 C 0.1 -0.34 0.34 -0.1 1 0 C 0.34 0.1 0.1 0.34 0 1 C -0.1 0.34 -0.34 0.1 -1 0 C -0.34 -0.1 -0.1 -0.34 0 -1 Z";
  return (
    <path
      d={d}
      transform={`translate(${cx} ${cy}) scale(${r})`}
      fill={fill}
      opacity={opacity}
    />
  );
}

/** Geometric "2": upper arc, diagonal, foil base rule with hatching. */
function DigitTwo({ x, y }: { x: number; y: number }) {
  const cx = x + 62;
  const cy = y + 58;
  const R = 44;
  return (
    <g>
      <path
        d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
        fill="none"
        stroke={FOREST}
        strokeWidth={34}
      />
      <line
        x1={cx + R}
        y1={cy}
        x2={x + 26}
        y2={y + 126}
        stroke={FOREST}
        strokeWidth={34}
        strokeLinecap="butt"
      />
      <line
        x1={x + 14}
        y1={y + 146}
        x2={x + 114}
        y2={y + 146}
        stroke={GOLD}
        strokeWidth={34}
      />
      <g stroke={GOLD_LT} strokeWidth={1.3} opacity={0.75}>
        <line x1={x + 24} y1={y + 137} x2={x + 110} y2={y + 137} />
        <line x1={x + 24} y1={y + 146} x2={x + 112} y2={y + 146} />
        <line x1={x + 24} y1={y + 155} x2={x + 110} y2={y + 155} />
      </g>
      <circle cx={x + 22} cy={y + 28} r={21} fill={GOLD} />
    </g>
  );
}

/** Geometric "0": a quadrant-blocked foil ring with a star in the counter. */
function DigitZero({ x, y }: { x: number; y: number }) {
  const cx = x + 62;
  const cy = y + 82;
  const R = 46;
  const seg = (
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: string,
    sweep: 0 | 1,
  ) => (
    <path
      d={`M ${fromX} ${fromY} A ${R} ${R} 0 0 ${sweep} ${toX} ${toY}`}
      fill="none"
      stroke={color}
      strokeWidth={36}
    />
  );
  return (
    <g>
      {/* counter-clockwise quadrants must use sweep 0, clockwise sweep 1 */}
      {seg(cx, cy - R, cx - R, cy, FOREST, 0)}
      {seg(cx, cy - R, cx + R, cy, CREAM_DEEP, 1)}
      {seg(cx + R, cy, cx, cy + R, FOREST, 1)}
      {seg(cx - R, cy, cx, cy + R, GOLD, 0)}
      <Sparkle cx={cx} cy={cy} r={19} fill={GOLD} />
      <Sparkle cx={cx} cy={cy} r={9} fill={CREAM} />
    </g>
  );
}

/** Geometric "7": forest cap, foil descent with a cream slice and stripes. */
function DigitSeven({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {/* foil fan tucked behind the descending stem */}
      <g stroke={GOLD} strokeWidth={5}>
        <line x1={x + 30} y1={y + 92} x2={x + 30} y2={y + 158} />
        <line x1={x + 40} y1={y + 98} x2={x + 40} y2={y + 158} />
        <line x1={x + 50} y1={y + 106} x2={x + 50} y2={y + 158} />
      </g>
      <rect x={x + 8} y={y + 10} width={108} height={34} fill={FOREST} />
      <line
        x1={x + 100}
        y1={y + 44}
        x2={x + 44}
        y2={y + 157}
        stroke={GOLD}
        strokeWidth={34}
      />
      <line
        x1={x + 90}
        y1={y + 52}
        x2={x + 36}
        y2={y + 157}
        stroke={CREAM_DEEP}
        strokeWidth={5}
        opacity={0.9}
      />
    </g>
  );
}

export default function Mark({
  className,
  showPlate = true,
  plateTone = "cream",
  title = "2027 Happy New Year",
}: Props) {
  const plate = plateTone === "gold" ? GOLD : CREAM;
  return (
    <svg
      viewBox="0 0 340 492"
      className={className}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={GOLD_LT} />
          <stop offset="52%" stopColor={GOLD} />
          <stop offset="100%" stopColor="#a97f2b" />
        </linearGradient>
        <clipPath id="plateClip">
          <rect x="0" y="0" width="340" height="492" rx="22" />
        </clipPath>
      </defs>

      {showPlate && (
        <rect x="0" y="0" width="340" height="492" rx="22" fill={plate} />
      )}

      <g clipPath="url(#plateClip)">
        {/* large hairline orbit, as on the poster */}
        <circle
          cx={170}
          cy={248}
          r={158}
          fill="none"
          stroke={GOLD}
          strokeWidth={1.4}
          opacity={0.75}
        />
        <path
          d="M 34 404 A 168 168 0 0 1 320 148"
          fill="none"
          stroke={GOLD}
          strokeWidth={1.2}
          opacity={0.5}
        />

        {/* foil fireworks */}
        <Burst cx={292} cy={54} r={42} seed={7} />
        <Burst cx={26} cy={306} r={34} rays={13} seed={21} a={FOREST} b={GOLD} />
        <Burst cx={310} cy={366} r={32} rays={13} seed={44} />
        <Burst cx={38} cy={92} r={22} rays={11} seed={99} a={FOREST} b={GOLD} />

        {/* sparkles in the margins */}
        <Sparkle cx={170} cy={44} r={12} />
        <Sparkle cx={22} cy={168} r={8} opacity={0.9} />
        <Sparkle cx={318} cy={140} r={9} opacity={0.9} />
        <Sparkle cx={320} cy={252} r={13} />
        <Sparkle cx={18} cy={392} r={9} />
        <Sparkle cx={306} cy={438} r={8} opacity={0.85} />
        <Sparkle cx={44} cy={452} r={7} opacity={0.8} />

        {/* numerals: 2 0 / 2 7 */}
        <DigitTwo x={35} y={92} />
        <DigitZero x={180} y={92} />
        <DigitTwo x={35} y={272} />
        <DigitSeven x={180} y={272} />

        {/* footer lockup */}
        <g>
          <line
            x1={14}
            y1={462}
            x2={40}
            y2={462}
            stroke={GOLD}
            strokeWidth={1.4}
          />
          <line
            x1={300}
            y1={462}
            x2={326}
            y2={462}
            stroke={GOLD}
            strokeWidth={1.4}
          />
          <Sparkle cx={50} cy={462} r={6} />
          <Sparkle cx={290} cy={462} r={6} />
          <text
            x={170}
            y={468}
            textAnchor="middle"
            fill={FOREST}
            fontFamily="Archivo, sans-serif"
            fontSize={16}
            fontWeight={700}
            letterSpacing={3}
          >
            HAPPY NEW YEAR
          </text>
        </g>
      </g>
    </svg>
  );
}
