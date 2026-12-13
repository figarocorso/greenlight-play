import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Heart,
  Link2,
  Lock,
  MessageSquare,
  PartyPopper,
  ShieldCheck,
  X,
} from "lucide-react";
import { getLocale, interpolate, type Lang } from "../engine/i18n";
import { QUESTIONNAIRE } from "../engine/schema";

const FRIES_LETTERS = ["F", "R", "I", "E", "S"];

export function EducationView({ lang }: { lang: Lang }) {
  const t = getLocale(lang);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl space-y-6"
    >
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-extrabold text-emerald-300">
          <BookOpen className="w-3.5 h-3.5" />
          CSS / SSC · FRIES
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          {t.education.title}
        </h1>
        <p className="text-slate-400 text-sm sm:text-base">
          {t.education.subtitle}
        </p>
      </div>

      {/* SSC Card */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-emerald-400 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" />
          {t.education.ssc_title}
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          {t.education.ssc_body}
        </p>
        <div className="grid grid-cols-3 gap-2.5 pt-1">
          {(lang === "es"
            ? ["Consensuado", "Seguro", "Sensato"]
            : ["Safe", "Sane", "Consensual"]
          ).map((word) => (
            <div
              key={word}
              className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 py-3 px-2 text-center text-xs sm:text-sm font-extrabold text-emerald-200"
            >
              {word}
            </div>
          ))}
        </div>
      </div>

      {/* FRIES Visual Cards */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-white">
          {t.education.fries_title}
        </h2>
        <div className="space-y-2.5">
          {t.education.fries_items.map((item, idx) => (
            <div
              key={item}
              className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-300 text-base font-black text-slate-950 shadow-md shadow-emerald-500/20">
                {FRIES_LETTERS[idx] ?? "•"}
              </span>
              <p className="text-sm text-slate-200 pt-1 leading-snug">{item}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Time Communication Timeline */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-white">
          {t.education.timeline_title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="glass-card rounded-3xl p-5 border-t-2 border-t-emerald-400/70">
            <h3 className="font-extrabold text-sm text-emerald-400 mb-2">
              {t.education.before_title}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {t.education.before_desc}
            </p>
          </div>
          <div className="glass-card rounded-3xl p-5 border-t-2 border-t-rose-400/70">
            <h3 className="font-extrabold text-sm text-rose-400 mb-2">
              {t.education.during_title}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {t.education.during_desc}
            </p>
          </div>
          <div className="glass-card rounded-3xl p-5 border-t-2 border-t-violet-400/70">
            <h3 className="font-extrabold text-sm text-violet-400 mb-2">
              {t.education.after_title}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {t.education.after_desc}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function HowToView({
  lang,
  onStart,
}: {
  lang: Lang;
  onStart: () => void;
}) {
  const t = getLocale(lang);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl space-y-6"
    >
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          {t.how_to.title}
        </h1>
        <p className="text-slate-400 text-sm sm:text-base">
          {t.how_to.subtitle}
        </p>
      </div>

      {/* Visual #fragment privacy diagram */}
      <div className="rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-emerald-300 flex items-center gap-2">
          <Lock className="w-5 h-5" />
          {t.how_to.privacy_title}
        </h2>
        <p className="text-sm text-emerald-100/90 leading-relaxed">
          {t.how_to.privacy_body}
        </p>

        <div className="rounded-2xl border border-white/10 bg-[#090b12]/80 p-3.5 font-mono text-xs flex flex-wrap items-center gap-1.5 overflow-x-auto">
          <span className="rounded-lg bg-white/10 px-2 py-1 text-slate-300">
            greenlight-play.app/
          </span>
          <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-300">
            #v1.eyJ2IjoxLCJteiI6WyJtb3V0aCJdfQ
          </span>
          <span className="text-[11px] font-sans font-semibold text-emerald-300/80 ml-auto">
            ← {lang === "es" ? "nunca sale de tu móvil" : "never leaves your phone"}
          </span>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
          <Link2 className="w-5 h-5 text-violet-400" />
          {t.how_to.links_title}
        </h2>
        <ol className="space-y-3">
          {t.how_to.links_steps.map((step, i) => (
            <li
              key={step}
              className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-sm text-slate-200"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-300 text-xs font-black text-slate-950">
                {i + 1}
              </span>
              <span className="pt-0.5 leading-snug">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 px-7 py-4 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-105 cursor-pointer"
      >
        <span>{t.start.cta}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

export function DebriefView({ lang }: { lang: Lang }) {
  const t = getLocale(lang);
  const [best, setBest] = useState("");
  const [nextTime, setNextTime] = useState("");
  const [feeling, setFeeling] = useState(t.debrief.q3_options[0]);
  const [copied, setCopied] = useState(false);

  const messageLines = [
    `GreenLight Play — ${t.debrief.title}`,
    `${t.debrief.q3_label} ${feeling}`,
    best.trim() ? `${t.debrief.q1_label} ${best.trim()}` : null,
    nextTime.trim() ? `${t.debrief.q2_label} ${nextTime.trim()}` : null,
  ].filter((x): x is string => Boolean(x));

  const handleCopy = async () => {
    await navigator.clipboard.writeText(messageLines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl space-y-6"
    >
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-extrabold text-amber-300">
          <PartyPopper className="w-3.5 h-3.5" />
          Aftercare & Check-in
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          {t.debrief.title}
        </h1>
        <p className="text-slate-400 text-sm sm:text-base">
          {t.debrief.subtitle}
        </p>
      </div>

      <div className="glass-card rounded-3xl p-6 space-y-5">
        <div className="space-y-2.5">
          <label className="text-sm font-extrabold text-white">
            {t.debrief.q3_label}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {t.debrief.q3_options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFeeling(opt)}
                className={`rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                  feeling === opt
                    ? "border-emerald-400 bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20"
                    : "border-white/10 bg-white/[0.03] text-slate-200 hover:bg-white/10"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-extrabold text-white">
            {t.debrief.q1_label}
          </label>
          <textarea
            rows={2}
            value={best}
            onChange={(e) => setBest(e.target.value)}
            placeholder={t.debrief.q1_placeholder}
            className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400 transition"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-extrabold text-white">
            {t.debrief.q2_label}
          </label>
          <textarea
            rows={2}
            value={nextTime}
            onChange={(e) => setNextTime(e.target.value)}
            placeholder={t.debrief.q2_placeholder}
            className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400 transition"
          />
        </div>

        {/* Live WhatsApp preview */}
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-950/30 p-4 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            {lang === "es" ? "Vista previa del mensaje" : "Message preview"}
          </p>
          <div className="text-xs text-slate-200 space-y-1 whitespace-pre-line">
            {messageLines.join("\n")}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 py-3.5 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-105 transition cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              {t.debrief.copied}
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              {t.debrief.btn_copy_debrief}
            </>
          )}
        </button>
      </div>

      {/* Natural donation card */}
      <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-amber-500/15 to-amber-500/5 p-6 space-y-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            {t.debrief.donate_kicker}
          </p>
          <h2 className="mt-1 text-xl font-black text-white">
            {t.debrief.donate_title}
          </h2>
          <p className="mt-1 text-sm text-slate-300">{t.debrief.donate_body}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {QUESTIONNAIRE.donation.suggested_amounts.map((amount) => (
            <a
              key={amount}
              href={`https://paypal.me/${QUESTIONNAIRE.donation.paypal_handle}/${amount}EUR`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-amber-400 px-4 py-3 text-sm font-black text-slate-950 hover:bg-amber-300 transition shadow-md shadow-amber-500/20"
            >
              <Heart className="w-4 h-4" />
              {interpolate(t.debrief.donate_cta, { amount })}
            </a>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function DonateModal({
  lang,
  onClose,
}: {
  lang: Lang;
  onClose: () => void;
}) {
  const t = getLocale(lang);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl border border-white/15 bg-[#121320] p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-amber-400" />
            {t.donate_modal.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          {t.donate_modal.body}
        </p>

        <div className="grid grid-cols-3 gap-2.5">
          {QUESTIONNAIRE.donation.suggested_amounts.map((amount) => (
            <a
              key={amount}
              href={`https://paypal.me/${QUESTIONNAIRE.donation.paypal_handle}/${amount}EUR`}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-300 py-3.5 text-center text-base font-black text-slate-950 hover:brightness-105 transition shadow-md shadow-emerald-500/20"
            >
              {amount}€
            </a>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-2xl border border-white/15 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5 cursor-pointer"
        >
          {t.donate_modal.close}
        </button>
      </motion.div>
    </motion.div>
  );
}
