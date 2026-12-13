import { useId, type ReactNode } from "react";
import { motion } from "framer-motion";

export type MascotMood =
  | "happy"
  | "wink"
  | "curious"
  | "shield"
  | "care"
  | "celebrate";

export type MascotAccent =
  | "indigo"
  | "teal"
  | "emerald"
  | "violet"
  | "rose"
  | "amber"
  | "cyan";

const PALETTES: Record<
  MascotAccent,
  {
    bgStart: string;
    bgEnd: string;
    border: string;
    glowInner: string;
    glowMid: string;
    glowOuter: string;
    orbFill: string;
    eyeFill: string;
    ray: string;
  }
> = {
  indigo: {
    bgStart: "#131630",
    bgEnd: "#17113b",
    border: "#818cf8",
    glowInner: "#e0e7ff",
    glowMid: "#6366f1",
    glowOuter: "#4338ca",
    orbFill: "#6366f1",
    eyeFill: "#eef2ff",
    ray: "#a5b4fc",
  },
  teal: {
    bgStart: "#0c1f24",
    bgEnd: "#052d2b",
    border: "#2dd4bf",
    glowInner: "#ccfbf1",
    glowMid: "#14b8a6",
    glowOuter: "#0f766e",
    orbFill: "#14b8a6",
    eyeFill: "#f0fdfa",
    ray: "#5eead4",
  },
  emerald: {
    bgStart: "#101a28",
    bgEnd: "#042b20",
    border: "#34d399",
    glowInner: "#a7f3d0",
    glowMid: "#10b981",
    glowOuter: "#059669",
    orbFill: "#10b981",
    eyeFill: "#ecfdf5",
    ray: "#6ee7b7",
  },
  violet: {
    bgStart: "#171429",
    bgEnd: "#1f0e38",
    border: "#c084fc",
    glowInner: "#e9d5ff",
    glowMid: "#a855f7",
    glowOuter: "#7e22ce",
    orbFill: "#a855f7",
    eyeFill: "#faf5ff",
    ray: "#d8b4fe",
  },
  rose: {
    bgStart: "#24111b",
    bgEnd: "#380c1c",
    border: "#fb7185",
    glowInner: "#fecdd3",
    glowMid: "#f43f5e",
    glowOuter: "#be123c",
    orbFill: "#f43f5e",
    eyeFill: "#fff1f2",
    ray: "#fda4af",
  },
  amber: {
    bgStart: "#241a0d",
    bgEnd: "#362008",
    border: "#fbbf24",
    glowInner: "#fef3c7",
    glowMid: "#f59e0b",
    glowOuter: "#b45309",
    orbFill: "#f59e0b",
    eyeFill: "#fffbeb",
    ray: "#fcd34d",
  },
  cyan: {
    bgStart: "#0d1f29",
    bgEnd: "#072d3d",
    border: "#38bdf8",
    glowInner: "#e0f2fe",
    glowMid: "#06b6d4",
    glowOuter: "#0284c7",
    orbFill: "#06b6d4",
    eyeFill: "#f0f9ff",
    ray: "#67e8f9",
  },
};

export function GreenLightMascot({
  mood = "happy",
  accent = "emerald",
  className = "w-12 h-12",
  animated = false,
}: {
  mood?: MascotMood;
  accent?: MascotAccent;
  className?: string;
  animated?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const effectiveAccent: MascotAccent = mood === "shield" ? "rose" : accent;
  const p = PALETTES[effectiveAccent];

  const svg = (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`bg-${uid}`}
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={p.bgStart} />
          <stop offset="100%" stopColor={p.bgEnd} />
        </linearGradient>
        <radialGradient
          id={`glow-${uid}`}
          cx="32"
          cy="32"
          r="25"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={p.glowInner} stopOpacity="0.95" />
          <stop offset="48%" stopColor={p.glowMid} stopOpacity="0.7" />
          <stop offset="100%" stopColor={p.glowOuter} stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`visor-${uid}`}
          x1="18"
          y1="20"
          x2="46"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#09131c" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#04080f" stopOpacity="0.96" />
        </linearGradient>
      </defs>

      {/* Outer dark-glass squircle (safely inset so strokes never clip) */}
      <rect x="3" y="3" width="58" height="58" rx="17" fill={`url(#bg-${uid})`} />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="17"
        stroke={p.border}
        strokeOpacity="0.6"
        strokeWidth="2"
      />

      {/* Ambient neon aura */}
      <circle cx="32" cy="32" r="25" fill={`url(#glow-${uid})`} />

      {/* Cardinal light rays (keeps the signature GreenLight identity) */}
      <path
        d="M32 7.5V11.5M32 52.5V56.5M7.5 32H11.5M52.5 32H56.5"
        stroke={p.ray}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />

      {/* Luminous orb ring */}
      <circle
        cx="32"
        cy="32"
        r="17.5"
        fill={p.orbFill}
        fillOpacity="0.3"
        stroke={p.ray}
        strokeWidth="1.6"
        strokeOpacity="0.85"
      />

      {/* Sleek modern face visor */}
      <rect
        x="17.5"
        y="21"
        width="29"
        height="22"
        rx="11"
        fill={`url(#visor-${uid})`}
        stroke={p.ray}
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      {/* Expressive eyes + micro-mouth */}
      <g className={animated ? "mascot-eyes" : undefined}>
        {mood === "happy" && (
          <>
            <rect x="23.5" y="27" width="4.2" height="7" rx="2.1" fill={p.eyeFill} />
            <rect x="36.3" y="27" width="4.2" height="7" rx="2.1" fill={p.eyeFill} />
            <path
              d="M28.5 37.2C29.7 38.6 34.3 38.6 35.5 37.2"
              stroke={p.ray}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {mood === "wink" && (
          <>
            <rect x="23.5" y="27" width="4.2" height="7" rx="2.1" fill={p.eyeFill} />
            <path
              d="M35.5 30.8C36.8 29 39.2 29 40.5 30.8"
              stroke={p.eyeFill}
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M28.5 37C30 38.7 34.2 38.7 35.8 36.8"
              stroke={p.ray}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {mood === "curious" && (
          <>
            <circle cx="25.8" cy="30.2" r="2.9" fill={p.eyeFill} />
            <circle cx="38.2" cy="29.4" r="3.3" fill={p.eyeFill} />
            <path
              d="M29.8 37.5H34.2"
              stroke={p.ray}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {mood === "shield" && (
          <>
            <rect x="23" y="29" width="5.2" height="4.2" rx="2.1" fill={p.eyeFill} />
            <rect x="35.8" y="29" width="5.2" height="4.2" rx="2.1" fill={p.eyeFill} />
            <path
              d="M29.5 37.5H34.5"
              stroke={p.ray}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {(mood === "care" || mood === "celebrate") && (
          <>
            <path
              d="M23 31.8C24.2 29.2 27.2 29.2 28.4 31.8"
              stroke={p.eyeFill}
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M35.6 31.8C36.8 29.2 39.8 29.2 41 31.8"
              stroke={p.eyeFill}
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M28 36.8C29.8 39 34.2 39 36 36.8"
              stroke={p.ray}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </>
        )}
      </g>

      {/* Subtle glass reflection */}
      <ellipse
        cx="25"
        cy="23.5"
        rx="4"
        ry="1.2"
        fill="#ffffff"
        fillOpacity="0.22"
      />
    </svg>
  );

  if (!animated) return svg;

  return (
    <motion.div
      animate={{ y: [0, -3.5, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      className="inline-flex shrink-0"
    >
      {svg}
    </motion.div>
  );
}

export type BuddyMood = "cheeky" | "tease" | "bro";

/** Second mascot: the cheeky, playful wingman ("tu colega gracioso") with warm coral-amber-violet neon aura */
export function PlayBuddyMascot({
  mood = "cheeky",
  className = "w-12 h-12",
  animated = false,
}: {
  mood?: BuddyMood;
  className?: string;
  animated?: boolean;
}) {
  const uid = useId().replace(/:/g, "");

  const svg = (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`buddy-bg-${uid}`}
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1f1330" />
          <stop offset="100%" stopColor="#2e1022" />
        </linearGradient>
        <radialGradient
          id={`buddy-glow-${uid}`}
          cx="32"
          cy="34"
          r="25"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#f472b6" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`buddy-border-${uid}`}
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="55%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
        <linearGradient
          id={`buddy-visor-${uid}`}
          x1="16"
          y1="20"
          x2="48"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#140c1f" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#080510" stopOpacity="0.98" />
        </linearGradient>
      </defs>

      {/* Outer dark-glass squircle with warm gradient rim (safely inset) */}
      <rect x="3" y="3" width="58" height="58" rx="17" fill={`url(#buddy-bg-${uid})`} />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="17"
        stroke={`url(#buddy-border-${uid})`}
        strokeOpacity="0.7"
        strokeWidth="2"
      />

      {/* Warm playful neon glow */}
      <circle cx="32" cy="34" r="24" fill={`url(#buddy-glow-${uid})`} />

      {/* Playful 4-point spark tuft on top right (distinguishes the buddy silhouette!) */}
      <path
        d="M46 10L47.4 13.6L51 15L47.4 16.4L46 20L44.6 16.4L41 15L44.6 13.6L46 10Z"
        fill="#fde68a"
      />
      <circle cx="15.5" cy="16.5" r="2" fill="#f472b6" fillOpacity="0.85" />

      {/* Slightly tilted cheeky head/visor */}
      <g transform="rotate(-4 32 34)">
        <rect
          x="15.5"
          y="21.5"
          width="33"
          height="24"
          rx="12"
          fill={`url(#buddy-visor-${uid})`}
          stroke={`url(#buddy-border-${uid})`}
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />

        <g className={animated ? "mascot-eyes" : undefined}>
          {mood === "cheeky" && (
            <>
              {/* Left mischievous raised eye */}
              <circle cx="25.5" cy="31" r="3" fill="#fef3c7" />
              {/* Right cheeky wink */}
              <path
                d="M35.5 31.8C37 29.2 40 29.2 41.5 31.8"
                stroke="#fef3c7"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Lopsided cheeky smirk */}
              <path
                d="M27.5 38.2C30.2 40.5 35.5 39.8 38 36.8"
                stroke="#f9a8d4"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}

          {mood === "tease" && (
            <>
              {/* Side-eye playful gaze */}
              <rect x="22" y="28.5" width="5.5" height="5.5" rx="2.75" fill="#fef3c7" />
              <circle cx="23.8" cy="30.5" r="1.3" fill="#1f1330" />
              <rect x="35.5" y="28.5" width="5.5" height="5.5" rx="2.75" fill="#fef3c7" />
              <circle cx="37.3" cy="30.5" r="1.3" fill="#1f1330" />
              {/* Big playful grin */}
              <path
                d="M26.5 37.8C29 41 35 41 37.5 37.8"
                stroke="#fde68a"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </>
          )}

          {mood === "bro" && (
            <>
              {/* Warm supportive ^ ^ eyes */}
              <path
                d="M22.5 32.2C23.8 29.5 26.8 29.5 28.1 32.2"
                stroke="#fef3c7"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="M35.9 32.2C37.2 29.5 40.2 29.5 41.5 32.2"
                stroke="#fef3c7"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="M28 38C30 39.8 34 39.8 36 38"
                stroke="#f9a8d4"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}
        </g>

        {/* Subtle visor gloss */}
        <ellipse
          cx="24.5"
          cy="24.5"
          rx="4.5"
          ry="1.2"
          fill="#ffffff"
          fillOpacity="0.22"
        />
      </g>
    </svg>
  );

  if (!animated) return svg;

  return (
    <motion.div
      animate={{ y: [0, -3, 0], rotate: [0, 2, -1.5, 0] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      className="inline-flex shrink-0"
    >
      {svg}
    </motion.div>
  );
}

/** Compact brand mark used in header, footer, and cards — Luz Verde identity */
export function BrandIcon({ className = "w-8 h-8" }: { className?: string }) {
  return <GreenLightMascot mood="happy" accent="emerald" className={className} />;
}

/** Two-mascot WhatsApp-style dialogue:
 *  - Left: Luz Verde (sober, clear) speaks the Title.
 *  - Right: PlayBuddy ("tu colega gracioso") replies with the witty Help tip.
 */
export function MascotPrompt({
  mood = "happy",
  buddyMood = "cheeky",
  accent = "emerald",
  counter,
  icon,
  title,
  subtitle,
}: {
  mood?: MascotMood;
  buddyMood?: BuddyMood;
  accent?: MascotAccent;
  counter?: string;
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}) {
  const effectiveAccent: MascotAccent =
    mood === "shield" && accent === "emerald" ? "rose" : accent;

  const primaryBubbleStyles: Record<MascotAccent, string> = {
    indigo:
      "border-indigo-400/35 bg-indigo-500/[0.1] shadow-indigo-950/30",
    teal: "border-teal-400/35 bg-teal-500/[0.1] shadow-teal-950/30",
    emerald:
      "border-emerald-400/30 bg-emerald-500/[0.09] shadow-emerald-950/30",
    violet:
      "border-violet-400/30 bg-violet-500/[0.1] shadow-violet-950/30",
    rose: "border-rose-400/35 bg-rose-500/[0.11] shadow-rose-950/30",
    amber: "border-amber-400/35 bg-amber-500/[0.1] shadow-amber-950/30",
    cyan: "border-cyan-400/35 bg-cyan-500/[0.1] shadow-cyan-950/30",
  };

  const tailStyles: Record<MascotAccent, string> = {
    indigo: "border-indigo-400/35 bg-[#141732]",
    teal: "border-teal-400/35 bg-[#0b2324]",
    emerald: "border-emerald-400/30 bg-[#0e2122]",
    violet: "border-violet-400/30 bg-[#19132b]",
    rose: "border-rose-400/35 bg-[#26111c]",
    amber: "border-amber-400/35 bg-[#241a0d]",
    cyan: "border-cyan-400/35 bg-[#0c2029]",
  };

  return (
    <div className="space-y-2.5">
      {/* Row 1 (LEFT): Luz Verde — distinct slide from left */}
      <motion.div
        initial={{ opacity: 0, x: -72, scale: 0.92 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 290,
          damping: 24,
          delay: 0.08,
        }}
        className="flex items-start gap-2.5 sm:gap-3"
      >
        <div className="pt-0.5 shrink-0">
          <GreenLightMascot
            mood={mood}
            accent={effectiveAccent}
            animated
            className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
          />
        </div>

        <div
          className={`relative flex-1 min-w-0 rounded-2xl rounded-tl-md border px-4 py-3 text-left shadow-lg backdrop-blur-md ${primaryBubbleStyles[effectiveAccent]}`}
        >
          <span
            aria-hidden="true"
            className={`absolute top-4 -left-1.5 h-2.5 w-2.5 rotate-45 border-b border-l ${tailStyles[effectiveAccent]}`}
          />
          <div className="relative z-10 flex items-start justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white leading-snug flex items-center gap-2.5">
              {icon && <span className="shrink-0">{icon}</span>}
              <span>{title}</span>
            </h2>
            {counter && (
              <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[11px] font-bold text-slate-300">
                {counter}
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Row 2 (RIGHT): PlayBuddy — clear reply beat from right */}
      {subtitle && (
        <motion.div
          initial={{ opacity: 0, x: 72, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 290,
            damping: 24,
            delay: 0.38,
          }}
          className="flex items-start justify-end gap-2.5 sm:gap-3 pl-5 sm:pl-8"
        >
          <div className="relative flex-1 min-w-0 rounded-2xl rounded-tr-md border border-pink-400/25 bg-gradient-to-br from-fuchsia-500/[0.09] via-pink-500/[0.06] to-amber-500/[0.06] px-4 py-2.5 text-left text-xs sm:text-sm text-pink-50/90 leading-relaxed shadow-md shadow-fuchsia-950/30 backdrop-blur-md">
            <span
              aria-hidden="true"
              className="absolute top-3.5 -right-1.5 h-2.5 w-2.5 rotate-45 border-t border-r border-pink-400/25 bg-[#201224]"
            />
            <p className="relative z-10">{subtitle}</p>
          </div>

          <div className="pt-0.5 shrink-0">
            <PlayBuddyMascot
              mood={buddyMood}
              animated
              className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_6px_14px_rgba(88,28,135,0.45)]"
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}
