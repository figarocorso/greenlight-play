import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { getLocale, interpolate, type Lang } from "../engine/i18n";
import {
  buildGiveToolScreens,
  buildReceiveScreens,
  getRelevantProtectionZones,
  type CardState,
  type GiveToolScreen,
  type MarkLimitKey,
  type MediaLimitKey,
  type ProtectionZoneKey,
  type ReceiveScreen,
  type RestraintLimitKey,
  type ZoneSelection,
} from "../engine/questionnaire";
import { QUESTIONNAIRE } from "../engine/schema";
import { MascotPrompt } from "./BrandLogo";
import { ItemIcon } from "./ZoneIcons";
import {
  BODY_ENTER,
  getChapters,
  STEP_TRANSITION,
  STEP_VARIANTS,
  type FlowPhase,
} from "./flow/flowConfig";
import {
  ChapterProgressBar,
  SelectAllBar,
  StepNav,
  VisualZoneGrid,
} from "./flow/FlowPrimitives";
import { IntroScreen } from "./flow/IntroScreen";
import {
  CareFinalStep,
  MarksLimitsStep,
  MediaLimitsStep,
  ProtectionLimitsStep,
  RestraintsLimitsStep,
  StopWordStep,
} from "./flow/LimitsSteps";

export type { FlowPhase };

interface QuestionnaireFlowProps {
  lang: Lang;
  state: CardState;
  initialPhase?: FlowPhase;
  onPhaseChange?: (phase: FlowPhase) => void;
  onChange: (next: CardState) => void;
  onComplete: () => void;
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

  const goPhase = (next: FlowPhase, dir: 1 | -1 = 1) => {
    setNavDir(dir);
    setPhase(next);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [phase, subIdx]);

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
      })),
    [t]
  );

  const chapters = useMemo(() => getChapters(lang), [lang]);

  const relevantProtectionZones = useMemo(
    () => getRelevantProtectionZones(state),
    [state]
  );

  const activeChapterIdx = useMemo(() => {
    if (phase === "identity") return 0;
    if (phase === "pick_my" || phase === "pick_their") return 1;
    if (phase === "receive") return 2;
    if (phase === "give_tools") return 3;
    if (
      phase === "stopword" ||
      phase === "limits_protection" ||
      phase === "limits_marks" ||
      phase === "limits_media" ||
      phase === "limits_restraints"
    ) {
      return 4;
    }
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
    const hasProt = relevantProtectionZones.length > 0;
    const totalLimitSteps = hasProt ? 5 : 4;
    if (phase === "stopword") return Math.round((1 / totalLimitSteps) * 100);
    if (phase === "limits_protection") return Math.round((2 / totalLimitSteps) * 100);
    if (phase === "limits_marks") {
      return Math.round(((hasProt ? 3 : 2) / totalLimitSteps) * 100);
    }
    if (phase === "limits_media") {
      return Math.round(((hasProt ? 4 : 3) / totalLimitSteps) * 100);
    }
    return 100;
  }, [
    phase,
    subIdx,
    receiveScreens.length,
    giveToolScreens.length,
    relevantProtectionZones.length,
  ]);

  const jumpToChapter = (idx: number) => {
    const dir: 1 | -1 = idx >= activeChapterIdx ? 1 : -1;
    if (idx === 0) goPhase("identity", dir);
    else if (idx === 1) goPhase("pick_my", dir);
    else if (idx === 2) {
      if (receiveScreens.length > 0) {
        setSubIdx(0);
        goPhase("receive", dir);
      } else {
        goPhase("pick_my", dir);
      }
    } else if (idx === 3) {
      if (giveToolScreens.length > 0) {
        setSubIdx(0);
        goPhase("give_tools", dir);
      } else {
        goPhase("pick_their", dir);
      }
    } else if (idx === 4) {
      goPhase("stopword", dir);
    } else {
      goPhase("care_final", dir);
    }
  };

  // --- State mutators ---
  const toggleInList = (field: "myZones" | "theirZones", id: string) => {
    const list = state[field];
    const next = list.includes(id)
      ? list.filter((item) => item !== id)
      : [...list, id];
    onChange({ ...state, [field]: next });
  };

  const getReceiveSelection = (zoneId: string): ZoneSelection =>
    state.receive[zoneId] ?? { actors: [], protectedActors: [] };

  const toggleReceiveActor = (screen: ReceiveScreen, actorId: string) => {
    const sel = getReceiveSelection(screen.zoneId);
    const exists = sel.actors.includes(actorId);

    const nextActors = exists
      ? sel.actors.filter((a) => a !== actorId)
      : [...sel.actors, actorId];

    onChange({
      ...state,
      receive: {
        ...state.receive,
        [screen.zoneId]: { actors: nextActors, protectedActors: [] },
      },
    });
  };

  const selectAllReceiveActors = (screen: ReceiveScreen) => {
    const allIds = screen.actors.map((a) => a.actorId);
    onChange({
      ...state,
      receive: {
        ...state.receive,
        [screen.zoneId]: {
          actors: allIds,
          protectedActors: [],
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

  const toggleGiveTarget = (toolId: string, targetZoneId: string) => {
    const list = state.giveTools[toolId] ?? [];
    const next = list.includes(targetZoneId)
      ? list.filter((z) => z !== targetZoneId)
      : [...list, targetZoneId];
    onChange({ ...state, giveTools: { ...state.giveTools, [toolId]: next } });
  };

  const setGiveTargets = (toolId: string, targets: string[]) => {
    onChange({ ...state, giveTools: { ...state.giveTools, [toolId]: targets } });
  };

  const toggleProtectionZone = (zone: ProtectionZoneKey) =>
    onChange({
      ...state,
      limits: {
        ...state.limits,
        protection: {
          ...state.limits.protection,
          [zone]: !state.limits.protection[zone],
        },
      },
    });

  const toggleMarkLimit = (key: MarkLimitKey) =>
    onChange({
      ...state,
      limits: {
        ...state.limits,
        marks: { ...state.limits.marks, [key]: !state.limits.marks[key] },
      },
    });

  const toggleMediaLimit = (key: MediaLimitKey) =>
    onChange({
      ...state,
      limits: {
        ...state.limits,
        media: { ...state.limits.media, [key]: !state.limits.media[key] },
      },
    });

  const toggleRestraintLimit = (key: RestraintLimitKey) =>
    onChange({
      ...state,
      limits: {
        ...state.limits,
        restraints: {
          ...state.limits.restraints,
          [key]: !state.limits.restraints[key],
        },
      },
    });

  const toggleCareRule = (id: string) => {
    const exists = state.care.includes(id);
    onChange({
      ...state,
      care: exists ? state.care.filter((x) => x !== id) : [...state.care, id],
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

  // --- Receive & Give dynamic screen renderers ---
  const renderReceiveScreen = (screen: ReceiveScreen) => {
    const sel = getReceiveSelection(screen.zoneId);
    const zoneLabel = t.zones[screen.zoneId] ?? screen.zoneId;
    const title = interpolate(t.flow.step_2a_title, {
      zone: zoneLabel.toLowerCase(),
    });

    return (
      <motion.div
        key={`receive-${screen.zoneId}`}
        custom={navDir}
        variants={STEP_VARIANTS}
        initial="enter"
        animate="center"
        exit="exit"
        transition={STEP_TRANSITION}
        className="space-y-5"
      >
        <MascotPrompt
          mood="happy"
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

        <motion.div {...BODY_ENTER} className="space-y-5">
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

          <StepNav
            backLabel={t.flow.btn_back}
            nextLabel={sel.actors.length > 0 ? t.flow.btn_next : t.flow.btn_skip_zone}
            onBack={() => {
              setNavDir(-1);
              if (subIdx > 0) setSubIdx(subIdx - 1);
              else goPhase("pick_their", -1);
            }}
            onNext={() => {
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
          />
        </motion.div>
      </motion.div>
    );
  };

  const renderGiveToolScreen = (screen: GiveToolScreen) => {
    const selectedTargets = state.giveTools[screen.toolId] ?? [];
    const toolLabel = t.give_tools[screen.toolId] ?? screen.toolId;
    const title =
      t.give_tool_prompts[screen.toolId] ??
      interpolate(t.flow.step_2b_title, { tool: toolLabel.toLowerCase() });

    return (
      <motion.div
        key={`give-tool-${screen.toolId}`}
        custom={navDir}
        variants={STEP_VARIANTS}
        initial="enter"
        animate="center"
        exit="exit"
        transition={STEP_TRANSITION}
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

        <motion.div {...BODY_ENTER} className="space-y-5">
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

          <StepNav
            backLabel={t.flow.btn_back}
            nextLabel={
              selectedTargets.length > 0 ? t.flow.btn_next : t.flow.btn_skip_zone
            }
            nextVariant="violet"
            onBack={() => {
              setNavDir(-1);
              if (subIdx > 0) setSubIdx(subIdx - 1);
              else if (receiveScreens.length > 0) {
                setSubIdx(receiveScreens.length - 1);
                goPhase("receive", -1);
              } else {
                goPhase("pick_their", -1);
              }
            }}
            onNext={() => {
              setNavDir(1);
              if (subIdx + 1 < giveToolScreens.length) setSubIdx(subIdx + 1);
              else goPhase("stopword", 1);
            }}
          />
        </motion.div>
      </motion.div>
    );
  };

  return (
    <AnimatePresence mode="wait">
      {phase === "intro" ? (
        <IntroScreen t={t} onStart={() => goPhase("identity", 1)} />
      ) : (
        <motion.div
          key="flow-card"
          initial={{ opacity: 0, x: 72, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -72, scale: 0.96 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-xl"
        >
          <div className="py-1 sm:py-2">
            <ChapterProgressBar
              chapters={chapters}
              activeChapterIdx={activeChapterIdx}
              activeChapterFillPct={activeChapterFillPct}
              onJumpChapter={jumpToChapter}
            />

            <AnimatePresence mode="wait" custom={navDir}>
              {phase === "identity" && (
                <motion.div
                  key="identity"
                  custom={navDir}
                  variants={STEP_VARIANTS}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={STEP_TRANSITION}
                  className="space-y-6"
                >
                  <MascotPrompt
                    mood="happy"
                    buddyMood="cheeky"
                    accent="indigo"
                    title={t.flow.step_0_title}
                    subtitle={t.flow.step_0_sub}
                  />

                  <motion.div {...BODY_ENTER} className="space-y-6">
                    <div className="flex justify-center">
                      <motion.div
                        layout
                        className="inline-flex items-center gap-3 rounded-3xl border border-indigo-400/35 bg-indigo-500/10 px-6 py-3.5 shadow-lg shadow-indigo-950/40"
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

                    <StepNav
                      backLabel={t.flow.btn_back}
                      nextLabel={t.flow.btn_next}
                      onBack={() => goPhase("intro", -1)}
                      onNext={() => goPhase("pick_my", 1)}
                    />
                  </motion.div>
                </motion.div>
              )}

              {phase === "pick_my" && (
                <motion.div
                  key="pick_my"
                  custom={navDir}
                  variants={STEP_VARIANTS}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={STEP_TRANSITION}
                  className="space-y-5"
                >
                  <MascotPrompt
                    mood="happy"
                    buddyMood="cheeky"
                    accent="teal"
                    title={t.flow.step_1a_title}
                    subtitle={t.flow.step_1a_sub}
                  />

                  <motion.div {...BODY_ENTER} className="space-y-5">
                    <VisualZoneGrid
                      selectedList={state.myZones}
                      zonesText={t.zones}
                      allLabel={t.flow.select_all}
                      noneLabel={t.flow.clear_all}
                      accent="emerald"
                      onToggle={(id) => toggleInList("myZones", id)}
                      onSelectAll={() =>
                        onChange({
                          ...state,
                          myZones: QUESTIONNAIRE.zones.map((z) => z.id),
                        })
                      }
                      onClearAll={() => onChange({ ...state, myZones: [] })}
                    />

                    <StepNav
                      backLabel={t.flow.btn_back}
                      nextLabel={t.flow.btn_next}
                      onBack={() => goPhase("identity", -1)}
                      onNext={() => goPhase("pick_their", 1)}
                    />
                  </motion.div>
                </motion.div>
              )}

              {phase === "pick_their" && (
                <motion.div
                  key="pick_their"
                  custom={navDir}
                  variants={STEP_VARIANTS}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={STEP_TRANSITION}
                  className="space-y-5"
                >
                  <MascotPrompt
                    mood="curious"
                    buddyMood="tease"
                    accent="teal"
                    title={t.flow.step_1b_title}
                    subtitle={t.flow.step_1b_sub}
                  />

                  <motion.div {...BODY_ENTER} className="space-y-5">
                    <VisualZoneGrid
                      selectedList={state.theirZones}
                      zonesText={t.zones}
                      allLabel={t.flow.select_all}
                      noneLabel={t.flow.clear_all}
                      accent="violet"
                      onToggle={(id) => toggleInList("theirZones", id)}
                      onSelectAll={() =>
                        onChange({
                          ...state,
                          theirZones: QUESTIONNAIRE.zones.map((z) => z.id),
                        })
                      }
                      onClearAll={() => onChange({ ...state, theirZones: [] })}
                    />

                    {state.myZones.length === 0 &&
                      state.theirZones.length === 0 && (
                        <p className="text-xs text-slate-400">
                          {t.flow.empty_zones_hint}
                        </p>
                      )}

                    <StepNav
                      backLabel={t.flow.btn_back}
                      nextLabel={t.flow.btn_next}
                      nextVariant="violet"
                      onBack={() => goPhase("pick_my", -1)}
                      onNext={goNextFromTheirZones}
                    />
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
                <StopWordStep
                  t={t}
                  state={state}
                  navDir={navDir}
                  onChangeCustomStopWord={(customStopWord) =>
                    onChange({ ...state, customStopWord })
                  }
                  onBack={() => {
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
                  onNext={() =>
                    goPhase(
                      relevantProtectionZones.length > 0
                        ? "limits_protection"
                        : "limits_marks",
                      1
                    )
                  }
                />
              )}

              {phase === "limits_protection" && (
                <ProtectionLimitsStep
                  t={t}
                  state={state}
                  navDir={navDir}
                  relevantZones={relevantProtectionZones}
                  onToggleZone={toggleProtectionZone}
                  onBack={() => goPhase("stopword", -1)}
                  onNext={() => goPhase("limits_marks", 1)}
                />
              )}

              {phase === "limits_marks" && (
                <MarksLimitsStep
                  t={t}
                  state={state}
                  navDir={navDir}
                  onToggleMark={toggleMarkLimit}
                  onBack={() =>
                    goPhase(
                      relevantProtectionZones.length > 0
                        ? "limits_protection"
                        : "stopword",
                      -1
                    )
                  }
                  onNext={() => goPhase("limits_media", 1)}
                />
              )}

              {phase === "limits_media" && (
                <MediaLimitsStep
                  t={t}
                  state={state}
                  navDir={navDir}
                  onToggleMedia={toggleMediaLimit}
                  onBack={() => goPhase("limits_marks", -1)}
                  onNext={() => goPhase("limits_restraints", 1)}
                />
              )}

              {phase === "limits_restraints" && (
                <RestraintsLimitsStep
                  t={t}
                  state={state}
                  navDir={navDir}
                  onToggleRestraint={toggleRestraintLimit}
                  onBack={() => goPhase("limits_media", -1)}
                  onNext={() => goPhase("care_final", 1)}
                />
              )}

              {phase === "care_final" && (
                <CareFinalStep
                  t={t}
                  state={state}
                  navDir={navDir}
                  careCards={careCards}
                  onToggleCare={toggleCareRule}
                  onBack={() => goPhase("limits_restraints", -1)}
                  onFinish={onComplete}
                />
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
