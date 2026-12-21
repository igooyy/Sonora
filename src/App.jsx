import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { MotionConfig, useScroll } from "motion/react";
import { CHAPTERS } from "./data/sonoraData";
import { useTheme } from "./hooks/useTheme";
import {
  useIsMobile,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from "./hooks/useIsMobile";
import { useCursorLight } from "./hooks/useCursorLight";
import StageAtmosphere from "./components/ui/StageAtmosphere";
import ThemeToggle from "./components/ui/ThemeToggle";
import ChapterRail from "./components/ui/ChapterRail";
import OpeningScene from "./components/scenes/OpeningScene";

// Below-the-fold scenes loaded lazily for fast initial render
const RecordScene = lazy(() => import("./components/scenes/RecordScene"));
const GalleryScene = lazy(() => import("./components/scenes/GalleryScene"));
const SessionScene = lazy(() => import("./components/scenes/SessionScene"));
const GigMapScene = lazy(() => import("./components/scenes/GigMapScene"));
const TestimonialScene = lazy(
  () => import("./components/scenes/TestimonialScene")
);
const FinaleScene = lazy(() => import("./components/scenes/FinaleScene"));

const SAVED_KEY = "sonora-saved-cassettes";
const GIGS_KEY = "sonora-marked-gigs";

function readStoredArray(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function SceneFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-[60svh] w-full items-center justify-center"
    >
      <div className="h-px w-24 bg-[var(--line-strong)]" />
    </div>
  );
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const isMobile = useIsMobile(768);
  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef(null);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [activeTrackId, setActiveTrackId] = useState("kamar-tengah");
  const [savedIds, setSavedIds] = useState(() =>
    readStoredArray(SAVED_KEY, ["kamar-tengah"])
  );
  const [markedGigIds, setMarkedGigIds] = useState(() =>
    readStoredArray(GIGS_KEY, [])
  );

  // Cursor spotlight runs only on desktop non-touch devices
  useCursorLight(!isMobile && !isTouch && !reducedMotion);

  const { scrollYProgress } = useScroll();

  // Persist user's saved cassettes & marked gigs locally
  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage failures
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(GIGS_KEY, JSON.stringify(markedGigIds));
    } catch {
      // Ignore storage failures
    }
  }, [markedGigIds]);

  // Lenis smooth scroll active strictly on desktop pointer devices
  useEffect(() => {
    if (isMobile || isTouch || reducedMotion) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = null;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isMobile, isTouch, reducedMotion]);

  // Track active chapter cleanly via scroll position
  useEffect(() => {
    let ticking = false;
    const updateActive = () => {
      ticking = false;
      const probeY = window.scrollY + window.innerHeight * 0.42;
      let current = 0;

      CHAPTERS.forEach((chapter, idx) => {
        const el = document.getElementById(chapter.id);
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (probeY >= top) current = idx;
      });

      setActiveChapterIdx(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToSection = useCallback(
    (id) => {
      const target = document.getElementById(id);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: 0 });
      } else {
        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [reducedMotion]
  );

  const handleToggleSave = useCallback((id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleToggleGig = useCallback((id) => {
    setMarkedGigIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handlePlayTrack = useCallback(
    (id) => {
      setActiveTrackId(id);
      scrollToSection("session");
    },
    [scrollToSection]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full bg-[var(--bg)] text-[var(--ink)]">
        {/* Skip link for keyboard accessibility */}
        <a
          href="#record"
          className="sr-only focus:not-sr-only focus:fixed focus:left-6 focus:top-6 focus:z-[60] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--accent-ink)]"
        >
          Langsung ke konten utama
        </a>

        {/* Global lighting, film grain & subtle poster border */}
        <StageAtmosphere isMobile={isMobile} reducedMotion={reducedMotion} />

        {/* Minimal corner chrome (zero floating pill navbar) */}
        <header className="pointer-events-none fixed left-0 right-0 top-0 z-40 flex items-center justify-between px-6 py-5 sm:px-10 sm:py-6 md:px-16 lg:px-24">
          <button
            type="button"
            onClick={() => scrollToSection("opening")}
            aria-label="Kembali ke awal Sonora"
            className="pointer-events-auto whitespace-nowrap font-display text-lg tracking-[-0.03em] text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-xl"
          >
            SONORA
          </button>

          <div className="pointer-events-auto flex items-center gap-4">
            <span className="hidden tabular-nums text-xs text-[var(--ink-muted)] sm:inline">
              Kaset: <strong className="text-[var(--ink)]">{savedIds.length}</strong>
            </span>
            <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
          </div>
        </header>

        {/* Vertical chapter rail (desktop) & thin bottom progress bar (mobile) */}
        <ChapterRail
          chapters={CHAPTERS}
          activeIndex={activeChapterIdx}
          scrollProgress={scrollYProgress}
          onSelectChapter={scrollToSection}
        />

        {/* Seven fullscreen cinematic scenes */}
        <main className="relative z-10 w-full">
          <OpeningScene
            isDark={isDark}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onStartListening={() => scrollToSection("record")}
          />

          <Suspense fallback={<SceneFallback />}>
            <RecordScene
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              onPlayTrack={handlePlayTrack}
            />
          </Suspense>

          <Suspense fallback={<SceneFallback />}>
            <GalleryScene
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onPlayTrack={handlePlayTrack}
            />
          </Suspense>

          <Suspense fallback={<SceneFallback />}>
            <SessionScene
              isDark={isDark}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              activeTrackId={activeTrackId}
              onSelectTrackId={setActiveTrackId}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
            />
          </Suspense>

          <Suspense fallback={<SceneFallback />}>
            <GigMapScene
              reducedMotion={reducedMotion}
              markedGigIds={markedGigIds}
              onToggleGig={handleToggleGig}
            />
          </Suspense>

          <Suspense fallback={<SceneFallback />}>
            <TestimonialScene
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          </Suspense>

          <Suspense fallback={<SceneFallback />}>
            <FinaleScene
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              savedCount={savedIds.length}
              onSelectChapter={scrollToSection}
            />
          </Suspense>
        </main>
      </div>
    </MotionConfig>
  );
}
