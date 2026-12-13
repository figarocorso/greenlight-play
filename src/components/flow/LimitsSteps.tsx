import { motion } from "framer-motion";
import { Camera, Video } from "lucide-react";
import type { LocaleData } from "../../engine/i18n";
import type {
  CardState,
  MarkLimitKey,
  MediaLimitKey,
  ProtectionZoneKey,
  RestraintLimitKey,
} from "../../engine/questionnaire";
import { MascotPrompt } from "../BrandLogo";
import { ItemIcon } from "../ZoneIcons";
import { BODY_ENTER, STEP_TRANSITION, STEP_VARIANTS } from "./flowConfig";
import { GreenRedTile, ReactiveTipBubble, StepNav } from "./FlowPrimitives";

interface BaseStepProps {
  t: LocaleData;
  state: CardState;
  navDir: 1 | -1;
  onBack: () => void;
  onNext: () => void;
}

export function StopWordStep({
  t,
  state,
  navDir,
  onChangeCustomStopWord,
  onBack,
  onNext,
}: BaseStepProps & { onChangeCustomStopWord: (value: string) => void }) {
  return (
    <motion.div
      key="stopword"
      custom={navDir}
      variants={STEP_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      transition={STEP_TRANSITION}
      className="space-y-6"
    >
      <MascotPrompt
        mood="shield"
        buddyMood="bro"
        accent="rose"
        title={t.flow.step_stopword_title}
        subtitle={t.flow.step_stopword_sub}
      />

      <motion.div {...BODY_ENTER} className="space-y-6">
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
            onChange={(e) => onChangeCustomStopWord(e.target.value)}
            placeholder={t.flow.stopword_custom_placeholder}
            className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm font-semibold text-white placeholder:text-slate-500 outline-none focus:border-rose-400 transition"
          />
        </div>

        <StepNav
          backLabel={t.flow.btn_back}
          nextLabel={t.flow.btn_next}
          onBack={onBack}
          onNext={onNext}
        />
      </motion.div>
    </motion.div>
  );
}

export function ProtectionLimitsStep({
  t,
  state,
  navDir,
  relevantZones,
  onToggleZone,
  onBack,
  onNext,
}: BaseStepProps & {
  relevantZones: ProtectionZoneKey[];
  onToggleZone: (zone: ProtectionZoneKey) => void;
}) {
  return (
    <motion.div
      key="limits_protection"
      custom={navDir}
      variants={STEP_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      transition={STEP_TRANSITION}
      className="space-y-6"
    >
      <MascotPrompt
        mood="care"
        buddyMood="bro"
        accent="amber"
        title={t.flow.step_protection_title}
        subtitle={t.flow.step_protection_sub}
      />

      <motion.div {...BODY_ENTER} className="space-y-6">
        <div className="grid grid-cols-1 auto-rows-fr gap-3">
          {relevantZones.map((zoneKey) => (
            <GreenRedTile
              key={zoneKey}
              active={state.limits.protection[zoneKey]}
              icon={<ItemIcon id={zoneKey} className="w-5 h-5" />}
              label={t.zones[zoneKey]}
              greenBadge={t.flow.protection_yes}
              redBadge={t.flow.protection_no}
              onClick={() => onToggleZone(zoneKey)}
            />
          ))}
        </div>

        <StepNav
          backLabel={t.flow.btn_back}
          nextLabel={t.flow.btn_next}
          onBack={onBack}
          onNext={onNext}
        />
      </motion.div>
    </motion.div>
  );
}

const MARK_KEYS: MarkLimitKey[] = [
  "soft_hidden",
  "soft_visible",
  "lasting_hidden",
  "lasting_visible",
];

export function MarksLimitsStep({
  t,
  state,
  navDir,
  onToggleMark,
  onBack,
  onNext,
}: BaseStepProps & { onToggleMark: (key: MarkLimitKey) => void }) {
  return (
    <motion.div
      key="limits_marks"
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
        accent="amber"
        title={t.flow.step_marks_title}
        subtitle={t.flow.step_marks_sub}
      />

      <motion.div {...BODY_ENTER} className="space-y-6">
        <div className="grid grid-cols-1 auto-rows-fr gap-3">
          {MARK_KEYS.map((markKey) => (
            <GreenRedTile
              key={markKey}
              active={state.limits.marks[markKey]}
              label={t.limits.marks[markKey]}
              greenBadge={t.flow.btn_yes}
              redBadge={t.flow.btn_no}
              onClick={() => onToggleMark(markKey)}
            />
          ))}
        </div>

        <StepNav
          backLabel={t.flow.btn_back}
          nextLabel={t.flow.btn_next}
          onBack={onBack}
          onNext={onNext}
        />
      </motion.div>
    </motion.div>
  );
}

export function MediaLimitsStep({
  t,
  state,
  navDir,
  onToggleMedia,
  onBack,
  onNext,
}: BaseStepProps & { onToggleMedia: (key: MediaLimitKey) => void }) {
  const showTip = state.limits.media.photos || state.limits.media.videos;

  return (
    <motion.div
      key="limits_media"
      custom={navDir}
      variants={STEP_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      transition={STEP_TRANSITION}
      className="space-y-6"
    >
      <div className="space-y-2.5">
        <MascotPrompt
          mood="curious"
          buddyMood="tease"
          accent="amber"
          title={t.flow.step_media_title}
          subtitle={t.flow.step_media_sub}
        />
        <ReactiveTipBubble
          show={showTip}
          tipKey="media-own-phone-tip"
          text={t.flow.media_own_phone_tip}
        />
      </div>

      <motion.div {...BODY_ENTER} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 auto-rows-fr gap-3">
          <GreenRedTile
            active={state.limits.media.photos}
            icon={<Camera className="w-5 h-5" />}
            label={t.limits.media.photos}
            greenBadge={t.flow.btn_yes}
            redBadge={t.flow.btn_no}
            onClick={() => onToggleMedia("photos")}
          />
          <GreenRedTile
            active={state.limits.media.videos}
            icon={<Video className="w-5 h-5" />}
            label={t.limits.media.videos}
            greenBadge={t.flow.btn_yes}
            redBadge={t.flow.btn_no}
            onClick={() => onToggleMedia("videos")}
          />
        </div>

        <StepNav
          backLabel={t.flow.btn_back}
          nextLabel={t.flow.btn_next}
          onBack={onBack}
          onNext={onNext}
        />
      </motion.div>
    </motion.div>
  );
}

export function RestraintsLimitsStep({
  t,
  state,
  navDir,
  onToggleRestraint,
  onBack,
  onNext,
}: BaseStepProps & { onToggleRestraint: (key: RestraintLimitKey) => void }) {
  const showTip =
    state.limits.restraints.hands_arms || state.limits.restraints.legs_feet;

  return (
    <motion.div
      key="limits_restraints"
      custom={navDir}
      variants={STEP_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      transition={STEP_TRANSITION}
      className="space-y-6"
    >
      <div className="space-y-2.5">
        <MascotPrompt
          mood="curious"
          buddyMood="cheeky"
          accent="amber"
          title={t.flow.step_restraints_title}
          subtitle={t.flow.step_restraints_sub}
        />
        <ReactiveTipBubble
          show={showTip}
          tipKey="restraints-safety-tip"
          text={t.flow.restraints_safety_tip}
        />
      </div>

      <motion.div {...BODY_ENTER} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 auto-rows-fr gap-3">
          <GreenRedTile
            active={state.limits.restraints.hands_arms}
            icon={<ItemIcon id="hands" className="w-5 h-5" />}
            label={t.limits.restraints.hands_arms}
            greenBadge={t.flow.btn_yes}
            redBadge={t.flow.btn_no}
            onClick={() => onToggleRestraint("hands_arms")}
          />
          <GreenRedTile
            active={state.limits.restraints.legs_feet}
            icon={<ItemIcon id="feet" className="w-5 h-5" />}
            label={t.limits.restraints.legs_feet}
            greenBadge={t.flow.btn_yes}
            redBadge={t.flow.btn_no}
            onClick={() => onToggleRestraint("legs_feet")}
          />
        </div>

        <StepNav
          backLabel={t.flow.btn_back}
          nextLabel={t.flow.btn_next}
          onBack={onBack}
          onNext={onNext}
        />
      </motion.div>
    </motion.div>
  );
}

export function CareFinalStep({
  t,
  state,
  navDir,
  careCards,
  onToggleCare,
  onBack,
  onFinish,
}: Omit<BaseStepProps, "onNext"> & {
  careCards: Array<{ id: string; text: string }>;
  onToggleCare: (id: string) => void;
  onFinish: () => void;
}) {
  return (
    <motion.div
      key="care_final"
      custom={navDir}
      variants={STEP_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      transition={STEP_TRANSITION}
      className="space-y-6"
    >
      <MascotPrompt
        mood="care"
        buddyMood="cheeky"
        accent="cyan"
        title={t.flow.step_care_title}
        subtitle={t.flow.step_care_sub}
      />

      <motion.div {...BODY_ENTER} className="space-y-6">
        <div className="grid grid-cols-1 auto-rows-fr gap-3">
          {careCards.map((card) => (
            <GreenRedTile
              key={card.id}
              active={state.care.includes(card.id)}
              icon={<ItemIcon id={card.id} className="w-5 h-5" />}
              label={card.text}
              greenBadge={t.flow.btn_yes}
              redBadge={t.flow.btn_no}
              onClick={() => onToggleCare(card.id)}
            />
          ))}
        </div>

        <StepNav
          backLabel={t.flow.btn_back}
          nextLabel={t.flow.btn_finish}
          onBack={onBack}
          onNext={onFinish}
          nextVariant="finish"
        />
      </motion.div>
    </motion.div>
  );
}
