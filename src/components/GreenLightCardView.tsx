import { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  CameraOff,
  Check,
  Copy,
  Download,
  Edit3,
  Lightbulb,
  RotateCcw,
  Share2,
  Shield,
  Video,
} from "lucide-react";
import { shareOrDownloadCardPng } from "../engine/cardRenderer";
import { encodeCardToHash } from "../engine/codec";
import { getLocale, type Lang } from "../engine/i18n";
import {
  computeActiveSafetyTips,
  getDisplayIdentity,
  getRelevantProtectionZones,
  type CardState,
  type MarkLimitKey,
  type RestraintLimitKey,
} from "../engine/questionnaire";
import { GreenLightMascot } from "./BrandLogo";
import { ItemIcon } from "./ZoneIcons";

interface GreenLightCardViewProps {
  lang: Lang;
  state: CardState;
  onEdit: () => void;
  onReset: () => void;
}

export function GreenLightCardView({
  lang,
  state,
  onEdit,
  onReset,
}: GreenLightCardViewProps) {
  const t = getLocale(lang);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const tips = computeActiveSafetyTips(state);
  const identity = getDisplayIdentity(state);
  const stopWord = state.customStopWord.trim()
    ? `${t.flow.stopword_default} / ${state.customStopWord.trim()}`
    : t.flow.stopword_default;

  const receiveEntries = Object.entries(state.receive).filter(
    ([, sel]) => sel.actors.length > 0
  );
  const giveEntries = Object.entries(state.giveTools).filter(
    ([, targets]) => targets.length > 0
  );

  const protectedLimitZones = getRelevantProtectionZones(state).filter(
    (z) => state.limits.protection[z]
  );
  const activeMarks = (
    [
      "soft_hidden",
      "soft_visible",
      "lasting_hidden",
      "lasting_visible",
    ] as MarkLimitKey[]
  ).filter((k) => state.limits.marks[k]);
  const activeRestraints = (
    ["hands_arms", "legs_feet"] as RestraintLimitKey[]
  ).filter((k) => state.limits.restraints[k]);

  const hasAny = true;

  const handleCopyLink = async () => {
    const hash = encodeCardToHash(state);
    window.history.replaceState(null, "", hash);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleShare = async (forceDownload: boolean) => {
    setBusy(true);
    try {
      await shareOrDownloadCardPng(state, lang, forceDownload);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto max-w-2xl space-y-5"
    >
      {/* Visual VIP Pass Card */}
      <div className="relative">
        {/* Soft ambient glow behind the pass */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 -z-10 rounded-[32px] bg-gradient-to-br from-emerald-500/20 via-teal-400/10 to-violet-500/20 blur-2xl opacity-75"
        />
        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/40 bg-gradient-to-br from-emerald-500/15 via-[#11131f] to-[#0a0b15] p-6 sm:p-8 shadow-2xl shadow-emerald-950/60">
          {/* Top luminous accent stripe */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-300 to-violet-400" />

          <div className="relative flex items-center justify-between gap-3 border-b border-dashed border-white/15 pb-5">
            {/* Ticket-style side notches */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -left-9 sm:-left-11 h-6 w-6 rounded-full bg-[#06070d] border border-emerald-400/30"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -right-9 sm:-right-11 h-6 w-6 rounded-full bg-[#06070d] border border-emerald-400/30"
            />
            <div className="flex items-center gap-3 min-w-0">
              <GreenLightMascot
                mood="celebrate"
                accent="emerald"
                animated
                className="w-12 h-12 shrink-0 drop-shadow-[0_6px_16px_rgba(16,185,129,0.3)]"
              />
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  {t.card.title} · {identity}
                </h2>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-400">
                  {t.card.subtitle}
                </p>
              </div>
            </div>
          </div>

        {/* Mandatory Stop Word */}
        <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-sm font-extrabold text-rose-200">
          <span className="h-3 w-3 shrink-0 rounded-full bg-rose-500 ring-4 ring-rose-500/25" />
          <span>
            {t.card.stopword_label}: {stopWord}
          </span>
        </div>

        <div className="mt-5 space-y-5">
          {!hasAny && (
            <p className="text-sm text-slate-400">{t.card.empty_state}</p>
          )}

          {state.toys.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                {t.card.section_toys}
              </h3>
              <div className="flex flex-wrap gap-2">
                {state.toys.map((toyId) => (
                  <span
                    key={toyId}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-200"
                  >
                    <ItemIcon id={toyId} className="w-3.5 h-3.5" />
                    <span>{t.toy_options[toyId]?.title ?? toyId}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {receiveEntries.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {t.card.section_receive}
              </h3>
              <div className="space-y-2.5">
                {receiveEntries.map(([zoneId, sel]) => (
                  <div
                    key={zoneId}
                    className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-3.5"
                  >
                    <div className="font-extrabold text-sm flex items-center gap-2 text-white mb-2">
                      <ItemIcon
                        id={zoneId}
                        className="w-4 h-4 text-emerald-300"
                      />
                      <span>{t.zones[zoneId]}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {sel.actors.map((actorId) => {
                        const label =
                          t.zones[actorId] ??
                          t.special_actors[actorId] ??
                          actorId;
                        const isProtected =
                          sel.protectedActors.includes(actorId);
                        return (
                          <span
                            key={actorId}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200"
                          >
                            <ItemIcon
                              id={actorId}
                              className="w-3.5 h-3.5 text-emerald-300"
                            />
                            <span>{label}</span>
                            {isProtected && (
                              <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                                <Shield className="w-2.5 h-2.5" />
                                {t.flow.protection_badge}
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {giveEntries.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-violet-400" />
                {t.card.section_give}
              </h3>
              <div className="space-y-2.5">
                {giveEntries.map(([toolId, targets]) => (
                  <div
                    key={toolId}
                    className="rounded-2xl border border-violet-400/20 bg-violet-500/[0.06] p-3.5"
                  >
                    <div className="font-extrabold text-sm flex items-center gap-2 text-white mb-2">
                      <ItemIcon
                        id={toolId}
                        className="w-4 h-4 text-violet-300"
                      />
                      <span>{t.give_tools[toolId] ?? toolId}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {targets.map((targetId) => (
                        <span
                          key={targetId}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200"
                        >
                          <ItemIcon
                            id={targetId}
                            className="w-3.5 h-3.5 text-violet-300"
                          />
                          <span>{t.zones[targetId]}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              {t.card.section_care}
            </h3>
            <div className="flex flex-wrap gap-2">
              {protectedLimitZones.length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-200">
                  <Shield className="w-3.5 h-3.5 text-emerald-300" />
                  <span>
                    {t.limits.card_protection_prefix}:{" "}
                    {protectedLimitZones.map((z) => t.zones[z]).join(", ")}
                  </span>
                </span>
              )}

              {activeMarks.length > 0 ? (
                activeMarks.map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>{t.limits.marks[k]}</span>
                  </span>
                ))
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span>{t.limits.card_no_marks}</span>
                </span>
              )}

              {!state.limits.media.photos && !state.limits.media.videos ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100">
                  <CameraOff className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{t.limits.card_no_media}</span>
                </span>
              ) : (
                <>
                  {state.limits.media.photos && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100">
                      <Camera className="w-3.5 h-3.5 text-emerald-300" />
                      <span>{t.limits.media.photos}</span>
                    </span>
                  )}
                  {state.limits.media.videos && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100">
                      <Video className="w-3.5 h-3.5 text-emerald-300" />
                      <span>{t.limits.media.videos}</span>
                    </span>
                  )}
                </>
              )}

              {activeRestraints.length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100">
                  <ItemIcon
                    id="toys_ropes"
                    className="w-3.5 h-3.5 text-emerald-300"
                  />
                  <span>
                    {t.limits.card_restraints_prefix}:{" "}
                    {activeRestraints
                      .map((k) => t.limits.restraints[k])
                      .join(", ")}
                  </span>
                </span>
              )}

              {state.care.map((id) => (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100"
                >
                  <ItemIcon id={id} className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{t.care_rules[id]?.text ?? id}</span>
                </span>
              ))}
            </div>
          </div>

          {tips.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                {t.card.section_tips}
              </h3>
              <div className="space-y-2">
                {tips.map((tipId) => (
                  <div
                    key={tipId}
                    className="flex items-start gap-2 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-100"
                  >
                    <Lightbulb className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                    <span>{t.safety_tips[tipId]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Mandatory Clause 0 */}
        <div className="relative mt-6 border-t border-dashed border-white/15 pt-5 text-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 -left-9 sm:-left-11 h-6 w-6 rounded-full bg-[#06070d] border border-emerald-400/30"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 -right-9 sm:-right-11 h-6 w-6 rounded-full bg-[#06070d] border border-emerald-400/30"
          />
          <p className="text-xs font-bold text-slate-200">{t.card.clause_0}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            {t.card.footer_debrief}
          </p>
        </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => handleShare(false)}
          className="btn-sheen inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 px-4 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-105 disabled:opacity-50 transition cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          {t.card.btn_share_png}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => handleShare(true)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {t.card.btn_download_png}
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              {t.card.copied}
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              {t.card.btn_copy_link}
            </>
          )}
        </button>
      </div>

      <div className="flex items-center justify-center gap-5 pt-1">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 hover:text-emerald-300 cursor-pointer"
        >
          <Edit3 className="w-4 h-4" />
          {t.card.btn_edit}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 hover:text-rose-300 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {t.card.btn_new}
        </button>
      </div>
    </motion.div>
  );
}
