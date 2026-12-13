import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { QUESTIONNAIRE } from "../../engine/schema";
import { GreenLightMascot, type MascotAccent } from "../BrandLogo";
import { ItemIcon } from "../ZoneIcons";
import type { ChapterMeta } from "./flowConfig";

/** Binary Green / Red tile (zero check/cross icons — pure Verde/Rojo semantic state) */
export function GreenRedTile({
  active,
  icon,
  label,
  greenBadge,
  redBadge,
  onClick,
}: {
  active: boolean;
  icon?: ReactNode;
  label: string;
  greenBadge: string;
  redBadge: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`relative flex h-full min-h-[82px] items-center justify-between gap-3 rounded-3xl border px-4 py-3.5 text-left transition-all duration-200 cursor-pointer ${
        active
          ? "border-emerald-400/75 bg-gradient-to-r from-emerald-500/22 via-emerald-500/12 to-teal-500/5 text-white glow-ring-emerald"
          : "border-rose-400/45 bg-gradient-to-r from-rose-500/16 via-rose-500/8 to-rose-500/[0.04] text-rose-100/95 shadow-md shadow-rose-950/30"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {icon && (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-colors ${
              active
                ? "bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/40"
                : "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/35"
            }`}
          >
            {icon}
          </span>
        )}
        <span className="text-sm font-extrabold leading-snug">{label}</span>
      </div>

      <span
        className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
          active
            ? "bg-emerald-400 text-slate-950"
            : "bg-rose-500/25 text-rose-200 border border-rose-400/35"
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full ${
            active ? "bg-slate-950/75" : "bg-rose-400"
          }`}
        />
        {active ? greenBadge : redBadge}
      </span>
    </motion.button>
  );
}

/** Counter + checkbox toggle bar ("Todas" / "Ninguna") */
export function SelectAllBar({
  selectedCount,
  totalCount,
  allLabel,
  noneLabel,
  accent,
  onSelectAll,
  onClearAll,
}: {
  selectedCount: number;
  totalCount: number;
  allLabel: string;
  noneLabel: string;
  accent: "emerald" | "violet";
  onSelectAll: () => void;
  onClearAll: () => void;
}) {
  const isEmerald = accent === "emerald";
  const allSelected = selectedCount === totalCount && totalCount > 0;
  const hasSelection = selectedCount > 0;

  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
        <span
          className={`h-1.5 w-1.5 rounded-full transition-colors ${
            hasSelection
              ? isEmerald
                ? "bg-emerald-400"
                : "bg-violet-400"
              : "bg-slate-600"
          }`}
        />
        <span>
          <span
            className={
              hasSelection
                ? isEmerald
                  ? "text-emerald-300 font-black"
                  : "text-violet-300 font-black"
                : "text-slate-300 font-black"
            }
          >
            {selectedCount}
          </span>{" "}
          / {totalCount}
        </span>
      </div>

      <div className="inline-flex items-center gap-1.5">
        <AnimatePresence initial={false}>
          {hasSelection && (
            <motion.button
              key="clear-all"
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              onClick={onClearAll}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-400 hover:bg-rose-500/10 hover:text-rose-300 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              {noneLabel}
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          role="checkbox"
          aria-checked={allSelected}
          whileTap={{ scale: 0.94 }}
          onClick={() => (allSelected ? onClearAll() : onSelectAll())}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
            allSelected
              ? isEmerald
                ? "border-emerald-400/75 bg-emerald-500/20 text-emerald-200 shadow-sm shadow-emerald-500/25"
                : "border-violet-400/75 bg-violet-500/20 text-violet-200 shadow-sm shadow-violet-500/25"
              : "border-white/12 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:border-white/20 hover:text-white"
          }`}
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-md border transition-colors ${
              allSelected
                ? isEmerald
                  ? "border-emerald-400 bg-emerald-400 text-slate-950"
                  : "border-violet-400 bg-violet-400 text-slate-950"
                : "border-white/25 bg-transparent"
            }`}
          >
            {allSelected && <Check className="w-3 h-3 stroke-[3]" />}
          </span>
          <span>{allLabel}</span>
        </motion.button>
      </div>
    </div>
  );
}

/** Unified Back / Continue footer bar across every step */
export function StepNav({
  backLabel,
  nextLabel,
  onBack,
  onNext,
  nextVariant = "emerald",
}: {
  backLabel: string;
  nextLabel: string;
  onBack: () => void;
  onNext: () => void;
  nextVariant?: "emerald" | "violet" | "finish";
}) {
  const nextStyle =
    nextVariant === "violet"
      ? "bg-violet-400 shadow-violet-500/25 hover:bg-violet-300 font-extrabold"
      : nextVariant === "finish"
      ? "btn-sheen bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 shadow-cyan-500/25 hover:brightness-105 font-black"
      : "bg-emerald-400 shadow-emerald-500/25 hover:bg-emerald-300 font-extrabold";

  return (
    <div className="flex items-center justify-between border-t border-white/[0.07] pt-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        {backLabel}
      </button>
      <button
        type="button"
        onClick={onNext}
        className={`inline-flex items-center gap-1.5 rounded-2xl px-6 py-3 text-sm text-slate-950 shadow-lg transition cursor-pointer ${nextStyle}`}
      >
        <span>{nextLabel}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

/** Reactive Luz Verde safety-tip chat bubble that animates in above tiles */
export function ReactiveTipBubble({
  show,
  tipKey,
  text,
  accent = "amber",
}: {
  show: boolean;
  tipKey: string;
  text: string;
  accent?: MascotAccent;
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key={tipKey}
          initial={{ opacity: 0, x: -48, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -32, scale: 0.94 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 25,
          }}
          className="flex items-start gap-2.5 sm:gap-3 pr-4"
        >
          <div className="pt-0.5 shrink-0">
            <GreenLightMascot
              mood="care"
              accent={accent}
              animated
              className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_6px_14px_rgba(120,53,15,0.45)]"
            />
          </div>
          <div className="relative flex-1 min-w-0 rounded-2xl rounded-tl-md border border-amber-400/35 bg-amber-500/[0.1] px-4 py-3 text-left text-xs sm:text-sm font-bold text-amber-100 shadow-lg shadow-amber-950/30 backdrop-blur-md">
            <span
              aria-hidden="true"
              className="absolute top-3.5 -left-1.5 h-2.5 w-2.5 rotate-45 border-b border-l border-amber-400/35 bg-[#241a0d]"
            />
            <p className="relative z-10">{text}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 12-zone visual body selector grid */
export function VisualZoneGrid({
  selectedList,
  zonesText,
  allLabel,
  noneLabel,
  accent,
  onToggle,
  onSelectAll,
  onClearAll,
}: {
  selectedList: string[];
  zonesText: Record<string, string>;
  allLabel: string;
  noneLabel: string;
  accent: "emerald" | "violet";
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}) {
  const isEmerald = accent === "emerald";

  return (
    <div className="space-y-3.5">
      <SelectAllBar
        selectedCount={selectedList.length}
        totalCount={QUESTIONNAIRE.zones.length}
        allLabel={allLabel}
        noneLabel={noneLabel}
        accent={accent}
        onSelectAll={onSelectAll}
        onClearAll={onClearAll}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 auto-rows-fr gap-3">
        {QUESTIONNAIRE.zones.map((z) => {
          const selected = selectedList.includes(z.id);
          return (
            <motion.button
              key={z.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => onToggle(z.id)}
              className={`relative flex h-full min-h-[104px] flex-col items-center justify-center gap-2.5 rounded-3xl border p-4 text-center transition-all duration-200 cursor-pointer ${
                selected
                  ? isEmerald
                    ? "border-emerald-400/80 bg-gradient-to-b from-emerald-500/25 via-emerald-500/12 to-emerald-500/5 text-white glow-ring-emerald"
                    : "border-violet-400/80 bg-gradient-to-b from-violet-500/25 via-violet-500/12 to-violet-500/5 text-white glow-ring-violet"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07] hover:border-white/20"
              }`}
            >
              <AnimatePresence>
                {selected && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 24 }}
                    className={`absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-slate-950 ${
                      isEmerald ? "bg-emerald-400" : "bg-violet-400"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </motion.span>
                )}
              </AnimatePresence>

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${
                  selected
                    ? isEmerald
                      ? "bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/40"
                      : "bg-violet-400/20 text-violet-300 ring-1 ring-violet-400/40"
                    : "bg-white/[0.06] text-slate-300"
                }`}
              >
                <ItemIcon id={z.id} className="w-5 h-5" />
              </div>

              <span className="text-xs sm:text-sm font-bold leading-tight">
                {zonesText[z.id]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/** Aligned 6-segment continuous gradient chapter progress bar (clickable in DEV) */
export function ChapterProgressBar({
  chapters,
  activeChapterIdx,
  activeChapterFillPct,
  onJumpChapter,
}: {
  chapters: ChapterMeta[];
  activeChapterIdx: number;
  activeChapterFillPct: number;
  onJumpChapter: (idx: number) => void;
}) {
  const isDev = import.meta.env.DEV;

  return (
    <div className="mb-6 grid grid-cols-6 gap-1.5 sm:gap-2">
      {chapters.map((chapter, idx) => {
        const isActive = idx === activeChapterIdx;
        const isPast = idx < activeChapterIdx;
        const fillPct = isPast ? 100 : isActive ? activeChapterFillPct : 0;

        const inner = (
          <>
            <span
              className={`block truncate text-center text-[9.5px] sm:text-[11px] font-bold transition-colors ${
                isActive
                  ? chapter.textColor
                  : isPast
                  ? "text-slate-300"
                  : "text-slate-600"
              }`}
            >
              <span className="sm:hidden">{chapter.short}</span>
              <span className="hidden sm:inline">{chapter.full}</span>
            </span>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                className={`h-full rounded-full ${chapter.barGradient}`}
                initial={false}
                animate={{ width: `${fillPct}%` }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </>
        );

        return isDev ? (
          <button
            key={chapter.full}
            type="button"
            title={`[DEV] Saltar a ${chapter.full}`}
            onClick={() => onJumpChapter(idx)}
            className="min-w-0 space-y-1.5 rounded-lg p-0.5 -m-0.5 transition hover:bg-white/[0.06] cursor-pointer"
          >
            {inner}
          </button>
        ) : (
          <div key={chapter.full} className="min-w-0 space-y-1.5">
            {inner}
          </div>
        );
      })}
    </div>
  );
}
