import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Shield,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";
import { getLocale, interpolate, type Lang } from "../engine/i18n";
import {
  buildGiveToolScreens,
  buildReceiveScreens,
  type CardState,
  type GiveToolScreen,
  type ReceiveScreen,
  type ZoneSelection,
} from "../engine/questionnaire";
import { QUESTIONNAIRE } from "../engine/schema";
import {
  GreenLightMascot,
  MascotPrompt,
  PlayBuddyMascot,
} from "./BrandLogo";
import { ItemIcon } from "./ZoneIcons";

interface QuestionnaireFlowProps {
  lang: Lang;
  state: CardState;
  initialPhase?: FlowPhase;
  onPhaseChange?: (phase: FlowPhase) => void;
  onChange: (next: CardState) => void;
  onComplete: () => void;
}

export type FlowPhase =
  | "intro"
  | "identity"
  | "pick_my"
  | "pick_their"
  | "receive"
  | "give_tools"
  | "stopword"
  | "cards";

function SelectAllBar({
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

export function QuestionnaireFlow({
  lang,
  state,
  initialPhase = "intro",
  onPhaseChange,
  onChange,
  onComplete,
}: QuestionnaireFlowProps) {
  const t = getLocale(lang);
  const [phase, setPhase] = useState<FlowPhase>(initialPhase);
  const [navDir, setNavDir] = useState<1 | -1>(1);
  const [subIdx, setSubIdx] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);

  const goPhase = (next: FlowPhase, dir: 1 | -1 = 1) => {
    setNavDir(dir);
    setPhase(next);
  };

  const stepVariants = {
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

  const stepTransition = {
    duration: 0.34,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  const bodyEnter = {
    initial: { opacity: 0, y: 48, scale: 0.94 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: {
      type: "spring" as const,
      stiffness: 260,
      damping: 22,
      delay: 0.72,
    },
  };

  useEffect(() => {
    onPhaseChange?.(phase);
  }, [phase, onPhaseChange]);

  const receiveScreens = useMemo(
    () => buildReceiveScreens(state.myZones, state.theirZones, state.toys),
    [state.myZones, state.theirZones, state.toys]
  );

  const giveToolScreens = useMemo(
    () => buildGiveToolScreens(state.myZones, state.theirZones, state.toys),
    [state.myZones, state.theirZones, state.toys]
  );

  const careCards = useMemo(
    () =>
      QUESTIONNAIRE.care_rules.map((r) => ({
        id: r.id,
        text: t.care_rules[r.id]?.text ?? r.id,
        yesLabel: t.care_rules[r.id]?.yes ?? t.flow.btn_yes,
        noLabel: t.care_rules[r.id]?.no ?? t.flow.btn_no,
      })),
    [t]
  );

  const chapters = useMemo(
    () =>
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
          ],
    [lang]
  );

  const activeChapterIdx = useMemo(() => {
    if (phase === "identity") return 0;
    if (phase === "pick_my" || phase === "pick_their") return 1;
    if (phase === "receive") return 2;
    if (phase === "give_tools") return 3;
    if (phase === "stopword") return 4;
    return 5;
  }, [phase]);

  const activeChapterFillPct = useMemo(() => {
    if (phase === "identity") return 100;
    if (phase === "pick_my") return 50;
    if (phase === "pick_their") return 100;
    if (phase === "receive") {
      return Math.round(((subIdx + 1) / Math.max(1, receiveScreens.length)) * 100);
    }
    if (phase === "give_tools") {
      return Math.round(((subIdx + 1) / Math.max(1, giveToolScreens.length)) * 100);
    }
    if (phase === "stopword") return 100;
    return Math.round(((cardIdx + 1) / Math.max(1, careCards.length)) * 100);
  }, [
    phase,
    subIdx,
    cardIdx,
    receiveScreens.length,
    giveToolScreens.length,
    careCards.length,
  ]);

  const toggleInList = (
    field: "myZones" | "theirZones" | "toys",
    id: string
  ) => {
    const list = state[field];
    const next = list.includes(id)
      ? list.filter((item) => item !== id)
      : [...list, id];
    onChange({ ...state, [field]: next });
  };

  const getReceiveSelection = (zoneId: string): ZoneSelection => {
    return state.receive[zoneId] ?? { actors: [], protectedActors: [] };
  };

  const toggleReceiveActor = (screen: ReceiveScreen, actorId: string) => {
    const sel = getReceiveSelection(screen.zoneId);
    const exists = sel.actors.includes(actorId);
    const option = screen.actors.find((a) => a.actorId === actorId);

    const nextActors = exists
      ? sel.actors.filter((a) => a !== actorId)
      : [...sel.actors, actorId];

    let nextProtected = sel.protectedActors;
    if (exists) {
      nextProtected = sel.protectedActors.filter((a) => a !== actorId);
    } else if (option?.defaultProtected) {
      nextProtected = Array.from(new Set([...sel.protectedActors, actorId]));
    }

    onChange({
      ...state,
      receive: {
        ...state.receive,
        [screen.zoneId]: {
          actors: nextActors,
          protectedActors: nextProtected,
        },
      },
    });
  };

  const selectAllReceiveActors = (screen: ReceiveScreen) => {
    const allIds = screen.actors.map((a) => a.actorId);
    const existing = getReceiveSelection(screen.zoneId);
    const defaultProtected = screen.actors
      .filter((a) => a.defaultProtected)
      .map((a) => a.actorId);
    const mergedProtected = Array.from(
      new Set([...existing.protectedActors, ...defaultProtected])
    );
    onChange({
      ...state,
      receive: {
        ...state.receive,
        [screen.zoneId]: {
          actors: allIds,
          protectedActors: mergedProtected,
        },
      },
    });
  };

  const clearAllReceiveActors = (zoneId: string) => {
    onChange({
      ...state,
      receive: {
        ...state.receive,
        [zoneId]: { actors: [], protectedActors: [] },
      },
    });
  };

  const toggleProtection = (zoneId: string, actorId: string) => {
    const sel = getReceiveSelection(zoneId);
    const exists = sel.protectedActors.includes(actorId);
    const nextProtected = exists
      ? sel.protectedActors.filter((a) => a !== actorId)
      : [...sel.protectedActors, actorId];
    onChange({
      ...state,
      receive: {
        ...state.receive,
        [zoneId]: { ...sel, protectedActors: nextProtected },
      },
    });
  };

  const toggleGiveTarget = (toolId: string, targetZoneId: string) => {
    const list = state.giveTools[toolId] ?? [];
    const next = list.includes(targetZoneId)
      ? list.filter((z) => z !== targetZoneId)
      : [...list, targetZoneId];
    onChange({
      ...state,
      giveTools: { ...state.giveTools, [toolId]: next },
    });
  };

  const setGiveTargets = (toolId: string, targets: string[]) => {
    onChange({
      ...state,
      giveTools: { ...state.giveTools, [toolId]: targets },
    });
  };

  const goNextFromTheirZones = () => {
    if (receiveScreens.length > 0) {
      setSubIdx(0);
      goPhase("receive", 1);
    } else if (giveToolScreens.length > 0) {
      setSubIdx(0);
      goPhase("give_tools", 1);
    } else {
      goPhase("stopword", 1);
    }
  };

  const answerCareCard = (yes: boolean) => {
    const card = careCards[cardIdx];
    const nextCare = yes
      ? Array.from(new Set([...state.care, card.id]))
      : state.care.filter((x) => x !== card.id);
    onChange({ ...state, care: nextCare });

    if (cardIdx + 1 < careCards.length) {
      setNavDir(1);
      setCardIdx(cardIdx + 1);
    } else {
      onComplete();
    }
  };

  const undoCareCard = () => {
    setNavDir(-1);
    if (cardIdx > 0) setCardIdx(cardIdx - 1);
    else goPhase("stopword", -1);
  };

  // Keyboard shortcuts on rapid Care cards (ArrowRight / Y = Yes, ArrowLeft / N = No)
  useEffect(() => {
    if (phase !== "cards") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "s" || e.key.toLowerCase() === "y") {
        e.preventDefault();
        answerCareCard(true);
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "n") {
        e.preventDefault();
        answerCareCard(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const renderVisualZoneGrid = (
    field: "myZones" | "theirZones",
    accent: "emerald" | "violet"
  ) => {
    const selectedList = state[field];
    const isEmerald = accent === "emerald";

    return (
      <div className="space-y-3.5">
        <SelectAllBar
          selectedCount={selectedList.length}
          totalCount={QUESTIONNAIRE.zones.length}
          allLabel={t.flow.select_all}
          noneLabel={t.flow.clear_all}
          accent={accent}
          onSelectAll={() =>
            onChange({
              ...state,
              [field]: QUESTIONNAIRE.zones.map((z) => z.id),
            })
          }
          onClearAll={() => onChange({ ...state, [field]: [] })}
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
                onClick={() => toggleInList(field, z.id)}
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
                  {t.zones[z.id]}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderReceiveScreen = (screen: ReceiveScreen) => {
    const sel = getReceiveSelection(screen.zoneId);
    const zoneLabel = t.zones[screen.zoneId] ?? screen.zoneId;
    const title = interpolate(t.flow.step_2a_title, {
      zone: zoneLabel.toLowerCase(),
    });

    const selectedProtectable = screen.actors.filter(
      (a) => a.askProtection && sel.actors.includes(a.actorId)
    );
    const hasDefaultProtected = selectedProtectable.some(
      (a) => a.defaultProtected
    );

    return (
      <motion.div
        key={`receive-${screen.zoneId}`}
        custom={navDir}
        variants={stepVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={stepTransition}
        className="space-y-5"
      >
        <MascotPrompt
          mood={hasDefaultProtected ? "care" : "happy"}
          buddyMood="cheeky"
          accent="emerald"
          counter={`${subIdx + 1}/${receiveScreens.length}`}
          icon={
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
              <ItemIcon id={screen.zoneId} className="w-4 h-4" />
            </span>
          }
          title={title}
          subtitle={t.flow.step_2a_sub}
        />

        <motion.div {...bodyEnter} className="space-y-5">
        <SelectAllBar
          selectedCount={sel.actors.length}
          totalCount={screen.actors.length}
          allLabel={t.flow.select_all}
          noneLabel={t.flow.clear_all}
          accent="emerald"
          onSelectAll={() => selectAllReceiveActors(screen)}
          onClearAll={() => clearAllReceiveActors(screen.zoneId)}
        />

        <div className="grid grid-cols-2 auto-rows-fr gap-2.5">
          {screen.actors.map((actor) => {
            const active = sel.actors.includes(actor.actorId);
            const label =
              actor.kind === "body"
                ? t.zones[actor.actorId] ?? actor.actorId
                : t.special_actors[actor.actorId] ?? actor.actorId;
            return (
              <motion.button
                key={actor.actorId}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleReceiveActor(screen, actor.actorId)}
                className={`relative flex h-full min-h-[76px] items-center gap-3 rounded-2xl border px-3.5 py-3 text-left text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "border-emerald-400/80 bg-gradient-to-br from-emerald-500/25 to-emerald-500/10 text-white shadow-md shadow-emerald-500/15"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    active
                      ? "bg-emerald-400/20 text-emerald-300"
                      : "bg-white/[0.06] text-slate-400"
                  }`}
                >
                  <ItemIcon id={actor.actorId} className="w-4 h-4" />
                </span>
                <span className="leading-snug pr-4">{label}</span>
                {active && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-slate-950"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {selectedProtectable.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 space-y-2.5"
            >
              <div className="space-y-0.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  {t.flow.protection_toggle}
                </p>
                {hasDefaultProtected && (
                  <p className="text-[11px] text-emerald-200/75">
                    {t.flow.protection_default_hint}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedProtectable.map((actor) => {
                  const isProtected = sel.protectedActors.includes(
                    actor.actorId
                  );
                  const label =
                    actor.kind === "body"
                      ? t.zones[actor.actorId] ?? actor.actorId
                      : t.special_actors[actor.actorId] ?? actor.actorId;
                  return (
                    <motion.button
                      key={actor.actorId}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() =>
                        toggleProtection(screen.zoneId, actor.actorId)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        isProtected
                          ? "border-emerald-400 bg-emerald-400 text-slate-950"
                          : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>
                        {label}: {isProtected ? t.flow.btn_yes : t.flow.btn_no}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between border-t border-white/[0.07] pt-5">
          <button
            type="button"
            onClick={() => {
              setNavDir(-1);
              if (subIdx > 0) setSubIdx(subIdx - 1);
              else goPhase("pick_their", -1);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.flow.btn_back}
          </button>
          <button
            type="button"
            onClick={() => {
              setNavDir(1);
              if (subIdx + 1 < receiveScreens.length) {
                setSubIdx(subIdx + 1);
              } else if (giveToolScreens.length > 0) {
                setSubIdx(0);
                goPhase("give_tools", 1);
              } else {
                goPhase("stopword", 1);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-300 transition cursor-pointer"
          >
            <span>
              {sel.actors.length > 0 ? t.flow.btn_next : t.flow.btn_skip_zone}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        </motion.div>
      </motion.div>
    );
  };

  const renderGiveToolScreen = (screen: GiveToolScreen) => {
    const selectedTargets = state.giveTools[screen.toolId] ?? [];
    const toolLabel = t.give_tools[screen.toolId] ?? screen.toolId;
    const title = interpolate(t.flow.step_2b_title, { tool: toolLabel });

    return (
      <motion.div
        key={`give-tool-${screen.toolId}`}
        custom={navDir}
        variants={stepVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={stepTransition}
        className="space-y-5"
      >
        <MascotPrompt
          mood="happy"
          buddyMood="tease"
          accent="violet"
          counter={`${subIdx + 1}/${giveToolScreens.length}`}
          icon={
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 ring-1 ring-violet-400/30">
              <ItemIcon id={screen.toolId} className="w-4 h-4" />
            </span>
          }
          title={title}
          subtitle={t.flow.step_2b_sub}
        />

        <motion.div {...bodyEnter} className="space-y-5">
        <SelectAllBar
          selectedCount={selectedTargets.length}
          totalCount={screen.targets.length}
          allLabel={t.flow.select_all}
          noneLabel={t.flow.clear_all}
          accent="violet"
          onSelectAll={() => setGiveTargets(screen.toolId, screen.targets)}
          onClearAll={() => setGiveTargets(screen.toolId, [])}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 auto-rows-fr gap-2.5">
          {screen.targets.map((targetId) => {
            const active = selectedTargets.includes(targetId);
            return (
              <motion.button
                key={targetId}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleGiveTarget(screen.toolId, targetId)}
                className={`relative flex h-full min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border p-3.5 text-center text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "border-violet-400/80 bg-gradient-to-b from-violet-500/25 to-violet-500/10 text-white shadow-md shadow-violet-500/15"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                }`}
              >
                {active && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-violet-400 text-slate-950"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </motion.span>
                )}
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    active
                      ? "bg-violet-400/20 text-violet-300"
                      : "bg-white/[0.06] text-slate-400"
                  }`}
                >
                  <ItemIcon id={targetId} className="w-4 h-4" />
                </span>
                <span className="leading-tight">{t.zones[targetId]}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.07] pt-5">
          <button
            type="button"
            onClick={() => {
              setNavDir(-1);
              if (subIdx > 0) setSubIdx(subIdx - 1);
              else if (receiveScreens.length > 0) {
                setSubIdx(receiveScreens.length - 1);
                goPhase("receive", -1);
              } else {
                goPhase("pick_their", -1);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.flow.btn_back}
          </button>
          <button
            type="button"
            onClick={() => {
              setNavDir(1);
              if (subIdx + 1 < giveToolScreens.length) {
                setSubIdx(subIdx + 1);
              } else {
                goPhase("stopword", 1);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-violet-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-violet-500/25 hover:bg-violet-300 transition cursor-pointer"
          >
            <span>
              {selectedTargets.length > 0
                ? t.flow.btn_next
                : t.flow.btn_skip_zone}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        </motion.div>
      </motion.div>
    );
  };

  const cardAccentGlow =
    phase === "pick_their" || phase === "give_tools"
      ? "from-violet-400 via-fuchsia-400 to-emerald-400"
      : phase === "stopword"
      ? "from-rose-500 via-rose-400 to-amber-400"
      : "from-emerald-400 via-teal-300 to-violet-400";

  const titleParts = t.start.title.split(", ");
  const titleLead = titleParts[0];
  const titleAccent = titleParts.slice(1).join(", ");

  return (
    <AnimatePresence mode="wait">
      {phase === "intro" ? (
        <motion.div
          key="intro-card"
          initial={{ opacity: 0, y: 28, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: -72, scale: 0.95 }}
          transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-xl"
        >
          <div className="glass-card overflow-hidden rounded-3xl p-6 sm:p-8 space-y-6">
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 via-teal-300 to-fuchsia-400 opacity-85"
            />

            {/* 4-message choreographed chat entering clearly in turn from left & right */}
            <div className="space-y-3.5">
              {/* 1. Left: Luz Verde — Headline */}
              <motion.div
                initial={{ opacity: 0, x: -76, scale: 0.92 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                  delay: 0.35,
                }}
                className="flex items-start gap-3"
              >
                <div className="pt-0.5 shrink-0">
                  <GreenLightMascot
                    mood="happy"
                    accent="emerald"
                    animated
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl shadow-xl shadow-emerald-500/20"
                  />
                </div>

                <div className="relative flex-1 min-w-0 rounded-2xl rounded-tl-md border border-emerald-400/30 bg-emerald-500/[0.09] px-4 py-3.5 sm:px-5 sm:py-4 text-left shadow-lg shadow-emerald-950/30 backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className="absolute top-4 -left-1.5 h-2.5 w-2.5 rotate-45 border-b border-l border-emerald-400/30 bg-[#0e2122]"
                  />
                  <h1 className="relative z-10 text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                    {titleAccent ? (
                      <>
                        {titleLead},{" "}
                        <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-400 bg-clip-text text-transparent">
                          {titleAccent}
                        </span>
                      </>
                    ) : (
                      t.start.title
                    )}
                  </h1>
                </div>
              </motion.div>

              {/* 2. Right: PlayBuddy — Zero cookies / zero servers */}
              <motion.div
                initial={{ opacity: 0, x: 76, scale: 0.92 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                  delay: 0.85,
                }}
                className="flex items-start justify-end gap-3 pl-5 sm:pl-10"
              >
                <div className="relative flex-1 min-w-0 rounded-2xl rounded-tr-md border border-pink-400/25 bg-gradient-to-br from-fuchsia-500/[0.09] via-pink-500/[0.06] to-amber-500/[0.06] px-4 py-3 text-left text-sm text-pink-50/95 leading-relaxed shadow-md shadow-fuchsia-950/30 backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className="absolute top-3.5 -right-1.5 h-2.5 w-2.5 rotate-45 border-t border-r border-pink-400/25 bg-[#201224]"
                  />
                  <p className="relative z-10">{t.start.subtitle}</p>
                </div>

                <div className="pt-0.5 shrink-0">
                  <PlayBuddyMascot
                    mood="cheeky"
                    animated
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shadow-lg shadow-fuchsia-950/40"
                  />
                </div>
              </motion.div>

              {/* 3. Left: Luz Verde — Solo Sí es Sí + revocability */}
              <motion.div
                initial={{ opacity: 0, x: -76, scale: 0.92 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                  delay: 1.35,
                }}
                className="flex items-start gap-3 pr-5 sm:pr-10"
              >
                <div className="pt-0.5 shrink-0">
                  <GreenLightMascot
                    mood="care"
                    accent="emerald"
                    animated
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shadow-lg shadow-emerald-500/15"
                  />
                </div>

                <div className="relative flex-1 min-w-0 rounded-2xl rounded-tl-md border border-emerald-400/25 bg-emerald-500/[0.06] px-4 py-3 text-left text-sm text-emerald-50/95 leading-relaxed shadow-md shadow-emerald-950/25 backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className="absolute top-3.5 -left-1.5 h-2.5 w-2.5 rotate-45 border-b border-l border-emerald-400/25 bg-[#0d1c1e]"
                  />
                  <p className="relative z-10">{t.start.chat_3}</p>
                </div>
              </motion.div>

              {/* 4. Right: PlayBuddy — Create card ready to share & enjoy */}
              <motion.div
                initial={{ opacity: 0, x: 76, scale: 0.92 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                  delay: 1.85,
                }}
                className="flex items-start justify-end gap-3 pl-5 sm:pl-10"
              >
                <div className="relative flex-1 min-w-0 rounded-2xl rounded-tr-md border border-pink-400/25 bg-gradient-to-br from-fuchsia-500/[0.09] via-pink-500/[0.06] to-amber-500/[0.06] px-4 py-3 text-left text-sm font-semibold text-pink-50 leading-relaxed shadow-md shadow-fuchsia-950/30 backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className="absolute top-3.5 -right-1.5 h-2.5 w-2.5 rotate-45 border-t border-r border-pink-400/25 bg-[#201224]"
                  />
                  <p className="relative z-10">{t.start.chat_4}</p>
                </div>

                <div className="pt-0.5 shrink-0">
                  <PlayBuddyMascot
                    mood="tease"
                    animated
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shadow-lg shadow-fuchsia-950/40"
                  />
                </div>
              </motion.div>
            </div>

            {/* Big primary Start CTA pops in right after the banter */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 22,
                delay: 2.25,
              }}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => goPhase("identity", 1)}
              className="btn-sheen w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 px-8 py-4 text-base sm:text-lg font-black text-slate-950 shadow-xl shadow-emerald-500/30 hover:brightness-105 transition cursor-pointer"
            >
              <span>{t.start.cta}</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="flow-card"
          initial={{ opacity: 0, x: 72, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -72, scale: 0.95 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-xl"
        >
          <div className="glass-card overflow-hidden rounded-3xl p-5 sm:p-8">
            {/* Dynamic top accent stripe */}
            <div
              aria-hidden="true"
              className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${cardAccentGlow} opacity-85`}
            />

            {/* Aligned 6-segment chapter progress bar */}
            <div className="mb-6 grid grid-cols-6 gap-1.5 sm:gap-2">
              {chapters.map((chapter, idx) => {
                const isActive = idx === activeChapterIdx;
                const isPast = idx < activeChapterIdx;
                const fillPct = isPast
                  ? 100
                  : isActive
                  ? activeChapterFillPct
                  : 0;
                const activeTextColor =
                  phase === "pick_their" || phase === "give_tools"
                    ? "text-violet-300"
                    : phase === "stopword"
                    ? "text-rose-300"
                    : "text-emerald-300";
                const segmentBarColor =
                  idx === 3
                    ? "bg-gradient-to-r from-violet-400 to-fuchsia-400"
                    : idx === 4
                    ? "bg-gradient-to-r from-rose-500 to-rose-400"
                    : "bg-gradient-to-r from-emerald-400 to-teal-300";

                return (
                  <div key={chapter.full} className="min-w-0 space-y-1.5">
                    <span
                      className={`block truncate text-center text-[9.5px] sm:text-[11px] font-bold transition-colors ${
                        isActive
                          ? activeTextColor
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
                        className={`h-full rounded-full ${segmentBarColor}`}
                        initial={false}
                        animate={{ width: `${fillPct}%` }}
                        transition={{
                          duration: 0.36,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <AnimatePresence mode="wait" custom={navDir}>
              {phase === "identity" && (
                <motion.div
                  key="identity"
                  custom={navDir}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={stepTransition}
                  className="space-y-6"
                >
              <MascotPrompt
                mood="happy"
                buddyMood="cheeky"
                accent="emerald"
                title={t.flow.step_0_title}
                subtitle={t.flow.step_0_sub}
              />

              <motion.div {...bodyEnter} className="space-y-6">
              {/* Live preview badge (no duplicate emoji!) */}
              <div className="flex justify-center">
                <motion.div
                  layout
                  className="inline-flex items-center gap-3 rounded-3xl border border-emerald-400/35 bg-emerald-500/10 px-6 py-3.5 shadow-lg shadow-emerald-950/40"
                >
                  <span className="text-3xl leading-none">
                    {state.fallbackEmoji}
                  </span>
                  {state.nickname.trim() && (
                    <span className="text-xl font-black text-white">
                      {state.nickname.trim()}
                    </span>
                  )}
                </motion.div>
              </div>

              <input
                type="text"
                maxLength={24}
                value={state.nickname}
                onChange={(e) =>
                  onChange({ ...state, nickname: e.target.value })
                }
                placeholder={t.flow.nickname_placeholder}
                className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-base font-semibold text-white placeholder:text-slate-500 outline-none focus:border-emerald-400 transition"
              />

              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  {t.flow.emoji_pick_label}
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {QUESTIONNAIRE.random_emojis.map((emoji) => {
                    const active = state.fallbackEmoji === emoji;
                    return (
                      <motion.button
                        key={emoji}
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={() =>
                          onChange({ ...state, fallbackEmoji: emoji })
                        }
                        className={`flex h-12 items-center justify-center rounded-2xl border text-2xl transition cursor-pointer ${
                          active
                            ? "border-emerald-400 bg-emerald-500/20 shadow-md shadow-emerald-500/25"
                            : "border-white/10 bg-white/[0.03] hover:bg-white/10"
                        }`}
                      >
                        {emoji}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.07] pt-5">
                <button
                  type="button"
                  onClick={() => goPhase("intro", -1)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.flow.btn_back}
                </button>
                <button
                  type="button"
                  onClick={() => goPhase("pick_my", 1)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-300 transition cursor-pointer"
                >
                  <span>{t.flow.btn_next}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              </motion.div>
            </motion.div>
          )}

          {phase === "pick_my" && (
            <motion.div
              key="pick_my"
              custom={navDir}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={stepTransition}
              className="space-y-5"
            >
              <MascotPrompt
                mood="happy"
                buddyMood="cheeky"
                accent="emerald"
                title={t.flow.step_1a_title}
                subtitle={t.flow.step_1a_sub}
              />

              <motion.div {...bodyEnter} className="space-y-5">
              {renderVisualZoneGrid("myZones", "emerald")}

              <div className="flex items-center justify-between border-t border-white/[0.07] pt-5">
                <button
                  type="button"
                  onClick={() => goPhase("identity", -1)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.flow.btn_back}
                </button>
                <button
                  type="button"
                  onClick={() => goPhase("pick_their", 1)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-300 transition cursor-pointer"
                >
                  <span>{t.flow.btn_next}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              </motion.div>
            </motion.div>
          )}

          {phase === "pick_their" && (
            <motion.div
              key="pick_their"
              custom={navDir}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={stepTransition}
              className="space-y-5"
            >
              <MascotPrompt
                mood="curious"
                buddyMood="tease"
                accent="violet"
                title={t.flow.step_1b_title}
                subtitle={t.flow.step_1b_sub}
              />

              <motion.div {...bodyEnter} className="space-y-5">
              {renderVisualZoneGrid("theirZones", "violet")}

              {state.myZones.length === 0 && state.theirZones.length === 0 && (
                <p className="text-xs text-slate-400">
                  {t.flow.empty_zones_hint}
                </p>
              )}

              <div className="flex items-center justify-between border-t border-white/[0.07] pt-5">
                <button
                  type="button"
                  onClick={() => goPhase("pick_my", -1)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.flow.btn_back}
                </button>
                <button
                  type="button"
                  onClick={goNextFromTheirZones}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-violet-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-violet-500/25 hover:bg-violet-300 transition cursor-pointer"
                >
                  <span>{t.flow.btn_next}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              </motion.div>
            </motion.div>
          )}

          {phase === "receive" &&
            receiveScreens[subIdx] &&
            renderReceiveScreen(receiveScreens[subIdx])}

          {phase === "give_tools" &&
            giveToolScreens[subIdx] &&
            renderGiveToolScreen(giveToolScreens[subIdx])}

          {phase === "stopword" && (
            <motion.div
              key="stopword"
              custom={navDir}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={stepTransition}
              className="space-y-6"
            >
              <MascotPrompt
                mood="shield"
                buddyMood="bro"
                accent="rose"
                title={t.flow.step_stopword_title}
                subtitle={t.flow.step_stopword_sub}
              />

              <motion.div {...bodyEnter} className="space-y-6">
              <div className="flex items-center gap-3 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-4 py-4 text-sm font-extrabold text-rose-200">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-rose-500 ring-4 ring-rose-500/30" />
                <span>
                  {t.flow.stopword_default} ({t.flow.stopword_mandatory_badge})
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">
                  {t.flow.stopword_custom_label}
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={state.customStopWord}
                  onChange={(e) =>
                    onChange({ ...state, customStopWord: e.target.value })
                  }
                  placeholder={t.flow.stopword_custom_placeholder}
                  className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm font-semibold text-white placeholder:text-slate-500 outline-none focus:border-rose-400 transition"
                />
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.07] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    if (giveToolScreens.length > 0) {
                      setSubIdx(giveToolScreens.length - 1);
                      goPhase("give_tools", -1);
                    } else if (receiveScreens.length > 0) {
                      setSubIdx(receiveScreens.length - 1);
                      goPhase("receive", -1);
                    } else {
                      goPhase("pick_their", -1);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.flow.btn_back}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx(0);
                    goPhase("cards", 1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-300 transition cursor-pointer"
                >
                  <span>{t.flow.btn_next}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              </motion.div>
            </motion.div>
          )}

          {phase === "cards" && careCards[cardIdx] && (
            <motion.div
              key={`card-${careCards[cardIdx].id}`}
              custom={navDir}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={stepTransition}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                  {t.flow.step_care_kicker} · {cardIdx + 1}/{careCards.length}
                </p>
                <button
                  type="button"
                  onClick={undoCareCard}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  {t.flow.btn_undo}
                </button>
              </div>

              <div className="flex flex-col items-center gap-4">
                <GreenLightMascot
                  mood="care"
                  accent="emerald"
                  animated
                  className="w-16 h-16 rounded-2xl shadow-xl shadow-emerald-500/20"
                />
                <div className="relative w-full rounded-3xl border border-emerald-400/25 bg-emerald-500/[0.06] px-6 py-8 text-center shadow-lg">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-3.5 rotate-45 border-t border-l border-emerald-400/25 bg-[#0d1c1e]"
                  />
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
                    <ItemIcon id={careCards[cardIdx].id} className="w-6 h-6" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black leading-snug text-white">
                    {careCards[cardIdx].text}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => answerCareCard(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-rose-400/40 bg-rose-500/15 py-4 px-3 text-sm font-extrabold text-rose-200 hover:bg-rose-500/25 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>{careCards[cardIdx].noLabel}</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => answerCareCard(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-400 py-4 px-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-300 transition cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{careCards[cardIdx].yesLabel}</span>
                </motion.button>
              </div>
              <p className="hidden sm:block text-center text-[11px] font-medium text-slate-500">
                {lang === "es"
                  ? "Atajo de teclado: ← No · Sí →"
                  : "Keyboard shortcut: ← No · Yes →"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
      )}
    </AnimatePresence>
  );
}
