import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { LocaleData } from "../../engine/i18n";
import { GreenLightMascot, PlayBuddyMascot } from "../BrandLogo";

export function IntroScreen({
  t,
  onStart,
}: {
  t: LocaleData;
  onStart: () => void;
}) {
  const [titleLead, titleAccent] = t.start.title.split(", ");

  return (
    <motion.div
      key="intro-card"
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -72, scale: 0.96 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex min-h-[72vh] w-full max-w-md flex-col items-center justify-center py-4"
    >
      <div className="w-full space-y-6">
        <div className="space-y-3.5">
          {/* 1. Left: Luz — Headline */}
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
                className="w-12 h-12 sm:w-14 sm:h-14 drop-shadow-[0_6px_16px_rgba(16,185,129,0.28)]"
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

          {/* 2. Right: Chispa — Free & zero-server privacy */}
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
                className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-[0_6px_14px_rgba(88,28,135,0.45)]"
              />
            </div>
          </motion.div>

          {/* 3. Left: Luz — Mission + Solo Sí es Sí */}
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
                className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-[0_6px_14px_rgba(16,185,129,0.22)]"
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

          {/* 4. Right: Chispa — Playful closer */}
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
                className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-[0_6px_14px_rgba(88,28,135,0.45)]"
              />
            </div>
          </motion.div>
        </div>

        {/* Big primary Start CTA */}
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
          onClick={onStart}
          className="btn-sheen w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 px-8 py-4 text-base sm:text-lg font-black text-slate-950 shadow-xl shadow-emerald-500/30 hover:brightness-105 transition-[filter] cursor-pointer"
        >
          <span>{t.start.cta}</span>
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
    </motion.div>
  );
}
