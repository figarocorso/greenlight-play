import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ChevronDown,
  Heart,
  HelpCircle,
  Menu,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { BrandIcon } from "./components/BrandLogo";
import { GreenLightCardView } from "./components/GreenLightCardView";
import {
  DebriefView,
  DonateModal,
  EducationView,
  HowToView,
} from "./components/InfoPages";
import {
  QuestionnaireFlow,
  type FlowPhase,
} from "./components/QuestionnaireFlow";
import { decodeCardFromHash, encodeCardToHash } from "./engine/codec";
import { detectInitialLang, getLocale, type Lang } from "./engine/i18n";
import { createInitialCardState, type CardState } from "./engine/questionnaire";

type Route = "play" | "card" | "education" | "how_to" | "debrief";

/** Subtle bottom gradient fade + gentle floating chevron when more content exists below the fold */
function ScrollHint() {
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const check = () => {
      const remaining =
        document.documentElement.scrollHeight -
        (window.scrollY + window.innerHeight);
      setHasMore(remaining > 32);
    };

    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });

    const observer = new ResizeObserver(check);
    observer.observe(document.body);

    const timer = window.setInterval(check, 450);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {hasMore && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex h-20 items-end justify-center bg-gradient-to-t from-[#06070d] via-[#06070d]/80 to-transparent pb-3"
        >
          <motion.button
            type="button"
            tabIndex={-1}
            onClick={() =>
              window.scrollBy({
                top: Math.round(window.innerHeight * 0.55),
                behavior: "smooth",
              })
            }
            animate={{ y: [0, 3.5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#0c0e18]/85 text-emerald-300 shadow-lg shadow-black/60 backdrop-blur-md hover:border-emerald-400/40 hover:text-emerald-200 transition cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function App() {
  const [lang, setLang] = useState<Lang>(detectInitialLang);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDonate, setShowDonate] = useState(false);
  const [flowKey, setFlowKey] = useState(0);
  const [flowInitialPhase, setFlowInitialPhase] = useState<FlowPhase>("intro");

  const [cardState, setCardState] = useState<CardState>(() => {
    const decoded = decodeCardFromHash(window.location.hash);
    return decoded ?? createInitialCardState();
  });

  const [route, setRoute] = useState<Route>(() => {
    return decodeCardFromHash(window.location.hash) ? "card" : "play";
  });

  const t = getLocale(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const navigate = (nextRoute: Route) => {
    setRoute(nextRoute);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const startFreshFlow = (phase: FlowPhase = "identity") => {
    setFlowInitialPhase(phase);
    setFlowKey((k) => k + 1);
    setRoute("play");
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleCompleteFlow = () => {
    const hash = encodeCardToHash(cardState);
    window.history.replaceState(null, "", hash);
    setRoute("card");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleReset = () => {
    setCardState(createInitialCardState());
    window.history.replaceState(null, "", window.location.pathname);
    startFreshFlow("identity");
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Animated ambient aurora + subtle architectural dot grid */}
      <div className="aurora-bg" aria-hidden="true">
        <div className="aurora-grid" />
        <div className="aurora-blob aurora-blob-emerald" />
        <div className="aurora-blob aurora-blob-violet" />
        <div className="aurora-blob aurora-blob-rose" />
      </div>

      {/* Sleek frosted header — secondary pages stay tucked in Menu */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#06070d]/75 backdrop-blur-2xl">
        <div className="mx-auto max-w-4xl px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => startFreshFlow("intro")}
            className="group flex items-center gap-2.5 font-black text-base tracking-tight text-white cursor-pointer"
          >
            <BrandIcon className="w-8 h-8 drop-shadow-[0_4px_10px_rgba(16,185,129,0.28)] transition-transform duration-200 group-hover:scale-105" />
            <span className="tracking-tight">{t.app.name}</span>
          </button>

          <div className="flex items-center gap-2">
            {/* Animated sliding ES / EN pill */}
            <div className="relative inline-flex rounded-full border border-white/10 bg-white/[0.04] p-0.5">
              {(["es", "en"] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`relative z-10 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                      active
                        ? "text-slate-950"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lang-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/40"
                      />
                    )}
                    {code}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-label={t.nav.menu}
              onClick={() => setMenuOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-xs font-bold text-slate-100 hover:bg-white/10 hover:border-white/20 transition cursor-pointer"
            >
              <Menu className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.nav.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-over Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-76 max-w-[85vw] border-l border-white/10 bg-[#0d0e18]/95 backdrop-blur-2xl p-5 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 font-black text-white">
                    <BrandIcon className="w-7 h-7 rounded-lg" />
                    <span>{t.app.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => startFreshFlow("identity")}
                    className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-emerald-300 bg-emerald-500/12 border border-emerald-400/25 hover:bg-emerald-500/20 transition cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    {t.nav.play}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("education")}
                    className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition cursor-pointer ${
                      route === "education"
                        ? "bg-white/10 text-white"
                        : "text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-emerald-400/80" />
                    {t.nav.education}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("how_to")}
                    className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition cursor-pointer ${
                      route === "how_to"
                        ? "bg-white/10 text-white"
                        : "text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    <HelpCircle className="w-4 h-4 text-violet-400/80" />
                    {t.nav.how_to}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("debrief")}
                    className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition cursor-pointer ${
                      route === "debrief"
                        ? "bg-white/10 text-white"
                        : "text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    <PartyPopper className="w-4 h-4 text-amber-400" />
                    {t.nav.debrief}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setShowDonate(true);
                    }}
                    className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold text-amber-300 hover:bg-amber-500/10 transition cursor-pointer"
                  >
                    <Heart className="w-4 h-4" />
                    {t.nav.donate}
                  </button>
                </nav>
              </div>

              <div className="rounded-2xl border border-emerald-400/15 bg-emerald-500/[0.05] p-3.5 text-xs text-slate-400">
                <p className="font-bold text-emerald-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{t.app.privacy_headline}</span>
                </p>
                <p className="mt-1 leading-relaxed">{t.app.privacy_sub}</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-5 sm:py-10 flex flex-col justify-center">
        {route === "play" && (
          <QuestionnaireFlow
            key={flowKey}
            lang={lang}
            state={cardState}
            initialPhase={flowInitialPhase}
            onChange={setCardState}
            onComplete={handleCompleteFlow}
          />
        )}
        {route === "card" && (
          <GreenLightCardView
            lang={lang}
            state={cardState}
            onEdit={() => startFreshFlow("identity")}
            onReset={handleReset}
          />
        )}
        {route === "education" && <EducationView lang={lang} />}
        {route === "how_to" && (
          <HowToView lang={lang} onStart={() => startFreshFlow("identity")} />
        )}
        {route === "debrief" && <DebriefView lang={lang} />}
      </main>

      <ScrollHint />

      {showDonate && (
        <DonateModal lang={lang} onClose={() => setShowDonate(false)} />
      )}
    </div>
  );
}
export default App;
