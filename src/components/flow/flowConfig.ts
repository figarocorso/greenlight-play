import type { Lang } from "../../engine/i18n";

export type FlowPhase =
  | "intro"
  | "identity"
  | "pick_my"
  | "pick_their"
  | "receive"
  | "give_tools"
  | "stopword"
  | "limits_protection"
  | "limits_marks"
  | "limits_media"
  | "limits_restraints"
  | "care_final";

export interface ChapterMeta {
  full: string;
  short: string;
  textColor: string;
  barGradient: string;
}

export function getChapters(lang: Lang): ChapterMeta[] {
  const labels =
    lang === "es"
      ? [
          { full: "Firma", short: "Firma" },
          { full: "Zonas", short: "Zonas" },
          { full: "Mi cuerpo", short: "Mi cuerpo" },
          { full: "Otros cuerpos", short: "Otros" },
          { full: "Límites", short: "Límites" },
          { full: "Acabando", short: "Acabando" },
        ]
      : [
          { full: "Sign", short: "Sign" },
          { full: "Zones", short: "Zones" },
          { full: "My body", short: "My body" },
          { full: "Other bodies", short: "Others" },
          { full: "Limits", short: "Limits" },
          { full: "Finishing", short: "Finish" },
        ];

  const styles = [
    {
      textColor: "text-indigo-300",
      barGradient: "bg-gradient-to-r from-indigo-400 to-teal-400",
    },
    {
      textColor: "text-teal-300",
      barGradient: "bg-gradient-to-r from-teal-400 to-emerald-400",
    },
    {
      textColor: "text-emerald-300",
      barGradient: "bg-gradient-to-r from-emerald-400 to-violet-400",
    },
    {
      textColor: "text-violet-300",
      barGradient: "bg-gradient-to-r from-violet-400 to-amber-400",
    },
    {
      textColor: "text-amber-300",
      barGradient: "bg-gradient-to-r from-amber-400 to-cyan-400",
    },
    {
      textColor: "text-cyan-300",
      barGradient: "bg-gradient-to-r from-cyan-400 to-emerald-400",
    },
  ];

  return labels.map((l, i) => ({
    ...l,
    ...styles[i],
  }));
}

export const STEP_VARIANTS = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 96 : -96,
    scale: 0.93,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -96 : 96,
    scale: 0.93,
  }),
};

export const STEP_TRANSITION = {
  duration: 0.34,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const BODY_ENTER = {
  initial: { opacity: 0, y: 48, scale: 0.94 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: {
    type: "spring" as const,
    stiffness: 260,
    damping: 22,
    delay: 0.72,
  },
};
