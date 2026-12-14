import { useId, type CSSProperties } from "react";

export type LemuMood = "idle" | "happy" | "cheer" | "thinking" | "sleepy" | "worried";

const INK = "var(--cat-ink)";
const TINT = "var(--lemu-tint, var(--accent))";
/** Tint-derived tones: a darker outline/shade and a light highlight give soft volume. */
const LINE = `color-mix(in oklab, ${TINT} 28%, #111)`;
const SHADE = `color-mix(in oklab, ${TINT} 68%, #0a1a00)`;
const LIGHT = `color-mix(in oklab, ${TINT} 50%, #fff)`;
const SW = 2.2;

type Look = "open" | "happy" | "sleep";

function Eye({ id, cx, cy, side, look }: { id: string; cx: number; cy: number; side: "l" | "r"; look: Look }) {
  return (
    <g data-part={`eye-${side}`}>
      {/* turret: cone with growth rings */}
      <circle cx={cx} cy={cy} r={12.5} fill={`url(#${id}-skin)`} stroke={LINE} strokeWidth={SW} />
      <circle cx={cx} cy={cy} r={10.6} fill="none" stroke={SHADE} strokeOpacity={0.45} strokeWidth={1} strokeDasharray="2 2.4" />
      {look === "open" && (
        <>
          <circle cx={cx} cy={cy} r={8.2} fill={`url(#${id}-eyeball)`} stroke={INK} strokeWidth={1.4} />
          <g className="lemu-pupil">
            <circle cx={cx + 1} cy={cy} r={4.6} fill="#e3a21a" />
            <circle cx={cx + 1} cy={cy} r={3.2} fill={INK} />
            <circle cx={cx + 2.5} cy={cy - 1.7} r={1.4} fill="#fff" />
            <circle cx={cx - 0.4} cy={cy + 1.6} r={0.6} fill="#fff" opacity={0.8} />
          </g>
          <ellipse className="lemu-lid" cx={cx} cy={cy} rx={9.2} ry={9.2} fill={`url(#${id}-skin)`} stroke={LINE} strokeWidth={1.4} />
        </>
      )}
      {look !== "open" && (
        <path
          d={
            look === "happy"
              ? `M${cx - 6} ${cy + 2} Q${cx} ${cy - 6} ${cx + 6} ${cy + 2}`
              : `M${cx - 6} ${cy - 1} Q${cx} ${cy + 5} ${cx + 6} ${cy - 1}`
          }
          fill="none"
          stroke={INK}
          strokeWidth={3}
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

const MOUTH: Record<LemuMood, string> = {
  idle: "M64 69 Q76 77 88 67",
  happy: "M64 68 Q76 78 89 66",
  cheer: "M64 66 Q77 85 91 64 Z",
  thinking: "M72 71 Q78 69 84 70",
  sleepy: "M71 70 Q77 73 83 70",
  worried: "M66 72 Q70.5 68 75 72 T84 72",
};

const TAIL = "M36 86 C18 88 8 100 20 108 C30 114 41 104 33 97 C28 93 23 99 27 102";

/**
 * Lemu, the SlangDaily chameleon: a soft-3D sticker built from tint-derived gradients, scale
 * texture, dorsal ridge and a branch to grip. Decorative only (aria-hidden); the speech bubble
 * carries meaning. `--lemu-tint` (e.g. a category colour) recolours every tone and animates.
 */
export function Lemu({
  mood,
  tint,
  size = 96,
  branch = true,
  className = "",
}: {
  mood: LemuMood;
  tint?: string;
  size?: number;
  /** Hide the branch for tiny avatar sizes. */
  branch?: boolean;
  className?: string;
}) {
  const id = `lemu${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const eyes: Look = mood === "happy" || mood === "cheer" ? "happy" : mood === "sleepy" ? "sleep" : "open";
  const style = (tint ? { "--lemu-tint": tint } : {}) as CSSProperties;
  return (
    <svg
      data-testid="lemu"
      data-mood={mood}
      aria-hidden="true"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`lemu ${className}`}
      style={style}
    >
      <defs>
        <radialGradient id={`${id}-skin`} cx="34%" cy="28%" r="78%">
          <stop offset="0" style={{ stopColor: LIGHT }} />
          <stop offset="0.48" style={{ stopColor: TINT }} />
          <stop offset="1" style={{ stopColor: SHADE }} />
        </radialGradient>
        <radialGradient id={`${id}-eyeball`} cx="40%" cy="35%" r="70%">
          <stop offset="0.55" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dcdcd2" />
        </radialGradient>
        <pattern id={`${id}-scales`} width="5" height="4.4" patternUnits="userSpaceOnUse">
          <circle cx="1.3" cy="1.2" r="1" style={{ fill: SHADE }} opacity="0.32" />
          <circle cx="3.8" cy="3.4" r="1" style={{ fill: SHADE }} opacity="0.32" />
        </pattern>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8784a" />
          <stop offset="1" stopColor="#6e4626" />
        </linearGradient>
      </defs>

      {branch && (
        <g data-part="branch">
          <path d="M10 106 C34 101 80 101 110 104" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d="M10 106 C34 101 80 101 110 104" fill="none" stroke={`url(#${id}-wood)`} strokeWidth={6.5} strokeLinecap="round" />
          <path d="M20 103.5 L30 103 M58 102.3 L66 102.3 M92 102.6 L100 103" stroke="#5a381d" strokeWidth={1} strokeLinecap="round" opacity={0.6} />
          <path d="M100 103 C104 94 112 92 114 94 C113 100 107 104 100 103 Z" fill="#4f9d3a" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M101 102 C105 98 109 96 112 95" fill="none" stroke="#2f6b22" strokeWidth={1} />
        </g>
      )}

      <g className="lemu-char">
        <g data-part="tail" className="lemu-tail">
          <path d={TAIL} fill="none" stroke={LINE} strokeWidth={12} strokeLinecap="round" />
          <path d={TAIL} fill="none" stroke={TINT} strokeWidth={7.6} strokeLinecap="round" />
          <path d={TAIL} fill="none" stroke={SHADE} strokeOpacity={0.55} strokeWidth={7.6} strokeDasharray="1.4 3.6" />
        </g>
        {/* dorsal ridge */}
        <path
          d="M28 75 L30 69 L34 71 L35 65 L39 67 L41 61 L45 63 L47 58 L51 61 L53 57 L57 60 Z"
          style={{ fill: SHADE }}
          stroke={LINE}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        {/* grip feet (zygodactyl: two mitten lobes each) */}
        <g data-part="feet" stroke={LINE} strokeWidth={1.8}>
          <ellipse cx={42} cy={101} rx={5} ry={4.4} fill={`url(#${id}-skin)`} />
          <ellipse cx={50} cy={101.4} rx={5} ry={4.4} fill={`url(#${id}-skin)`} />
          <ellipse cx={68} cy={101.6} rx={5} ry={4.4} fill={`url(#${id}-skin)`} />
          <ellipse cx={76} cy={101.8} rx={5} ry={4.4} fill={`url(#${id}-skin)`} />
        </g>
        <g data-part="body" className="lemu-body">
          <ellipse cx={58} cy={80} rx={30} ry={20} fill={`url(#${id}-skin)`} stroke={LINE} strokeWidth={SW} />
          <ellipse cx={58} cy={80} rx={30} ry={20} fill={`url(#${id}-scales)`} />
          {/* lateral stripe + belly sheen */}
          <path d="M33 84 C45 90 62 91 78 86" fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={3.2} strokeLinecap="round" />
          <ellipse cx={56} cy={92} rx={16} ry={4.5} fill={SHADE} opacity={0.25} />
          <path
            data-part="crest"
            d="M43 53 C38 32 57 17 75 28 C63 31 57 40 57 52 Z"
            fill={`url(#${id}-skin)`}
            stroke={LINE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d="M47 46 C47 36 55 28 64 27 M51 48 C52 40 57 34 63 32" fill="none" stroke={SHADE} strokeOpacity={0.6} strokeWidth={1.2} strokeLinecap="round" />
          {/* head */}
          <ellipse cx={72} cy={56} rx={29} ry={23} fill={`url(#${id}-skin)`} stroke={LINE} strokeWidth={SW} />
          <ellipse cx={72} cy={56} rx={29} ry={23} fill={`url(#${id}-scales)`} opacity={0.7} />
          <path d="M52 44 C58 36 70 33 80 34" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round" />
          <ellipse cx={52} cy={64} rx={4.2} ry={2.6} fill="#ff7ac6" opacity={0.5} />
          <ellipse cx={96} cy={62} rx={4.2} ry={2.6} fill="#ff7ac6" opacity={0.5} />
          <Eye id={id} cx={61} cy={49} side="l" look={eyes} />
          <Eye id={id} cx={85} cy={48} side="r" look={eyes} />
          {mood === "worried" && (
            <g data-part="brows" stroke={INK} strokeWidth={2.5} strokeLinecap="round">
              <path d="M53 33 L64 29.5" />
              <path d="M82 28.5 L93 32" />
            </g>
          )}
          <path
            data-part="mouth"
            d={MOUTH[mood]}
            fill={mood === "cheer" ? "#3a0d1c" : "none"}
            stroke={INK}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {mood === "cheer" && <path d="M71 74 Q77 79 84 73 Q78 72 71 74 Z" fill="#ff6fa5" />}
          {mood === "happy" && (
            <g data-part="tongue" className="lemu-tongue">
              <path d="M88 67 C97 66 104 63 110 58" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M88 67 C97 66 104 63 110 58" fill="none" stroke="#ff6fa5" strokeWidth={3.2} strokeLinecap="round" />
              <circle cx={111} cy={57} r={5} fill="#ff6fa5" stroke={INK} strokeWidth={2} />
              <circle cx={109.6} cy={55.6} r={1.4} fill="#fff" opacity={0.7} />
            </g>
          )}
        </g>
      </g>
      {mood === "sleepy" && (
        <g data-part="zzz" className="lemu-zzz" fill="currentColor" fontFamily="var(--font-heading)" fontWeight={700}>
          <text x={96} y={30} fontSize={12}>z</text>
          <text x={104} y={20} fontSize={10}>z</text>
          <text x={110} y={11} fontSize={8}>z</text>
        </g>
      )}
      {mood === "worried" && (
        <path
          data-part="sweat"
          className="lemu-sweat"
          d="M103 30 C99 37 99 41 103 41 C107 41 107 37 103 30 Z"
          fill="#7ab8ff"
          stroke={INK}
          strokeWidth={1.5}
        />
      )}
      {mood === "cheer" && (
        <g data-part="sparkles" className="lemu-sparkles" stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
          {(
            [
              [16, 30, "var(--flame)"],
              [104, 18, "var(--cat-genz)"],
              [110, 80, "var(--cat-internet)"],
              [12, 58, "var(--cat-friends)"],
            ] as const
          ).map(([x, y, c], i) => (
            <path
              key={i}
              style={{ animationDelay: `${i * 120}ms` }}
              d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z`}
              fill={c}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
