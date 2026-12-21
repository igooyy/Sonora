import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Bookmark,
  Check,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from "lucide-react";
import { CASSETTE_COLLECTION } from "../../data/sonoraData";
import { CINEMATIC_EASE, REVEAL_VIEWPORT } from "../../lib/motionConfig";
import { formatSeconds } from "../../lib/utils";

const SESSION_DURATION = 30;

export default function SessionScene({
  isDark,
  isMobile,
  reducedMotion,
  activeTrackId,
  onSelectTrackId,
  savedIds,
  onToggleSave,
}) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, active: false });

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(9);
  const [intensity, setIntensity] = useState(72);

  const trackIdx = Math.max(
    0,
    CASSETTE_COLLECTION.findIndex((t) => t.id === activeTrackId)
  );
  const currentTrack = CASSETTE_COLLECTION[trackIdx];
  const isSaved = savedIds.includes(currentTrack.id);

  const stateRef = useRef({
    isPlaying,
    elapsed,
    intensity,
    stripeColor: currentTrack.stripeColor,
    trackIdx,
  });

  useEffect(() => {
    stateRef.current = {
      isPlaying,
      elapsed,
      intensity,
      stripeColor: currentTrack.stripeColor,
      trackIdx,
    };
  }, [isPlaying, elapsed, intensity, currentTrack.stripeColor, trackIdx]);

  // Simulated 30-second playback timer (visual only, no external audio)
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev >= SESSION_DURATION) return 0;
        return +(prev + 0.1).toFixed(1);
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  // Lightweight responsive canvas visualizer paused via IntersectionObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = null;
    let isVisible = false;
    let phase = 0;
    const barCount = isMobile ? 34 : 64;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawBars = (t) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;

      const s = stateRef.current;
      ctx.clearRect(0, 0, width, height);
      const gap = isMobile ? 4 : 5;
      const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);
      const midY = height * 0.5;
      const ampScale = (s.intensity / 100) * (s.isPlaying ? 1 : 0.34);

      for (let i = 0; i < barCount; i += 1) {
        const norm = i / (barCount - 1);
        const distToPointer = Math.abs(norm - pointerRef.current.x);
        const hoverBoost = pointerRef.current.active
          ? Math.exp(-distToPointer * distToPointer * 28) * 0.55
          : 0;

        const baseWave =
          Math.abs(Math.sin(t * 2.4 + i * 0.34 + s.trackIdx)) * 0.62 +
          Math.abs(Math.cos(t * 1.5 - i * 0.21)) * 0.38;

        const windowFade = Math.sin(norm * Math.PI) * 0.68 + 0.32;
        const barHeight = Math.max(
          8,
          (baseWave * ampScale + hoverBoost * 0.65) * windowFade * (height * 0.78)
        );

        const x = i * (barWidth + gap);
        const y = midY - barHeight / 2;

        const isNearCenter =
          pointerRef.current.active && distToPointer < 0.08;

        if (isNearCenter) {
          ctx.fillStyle = isDark ? "#53a9ae" : "#1f6c72";
        } else if (i / barCount <= s.elapsed / SESSION_DURATION) {
          ctx.fillStyle = s.stripeColor;
        } else {
          ctx.fillStyle = isDark
            ? "rgba(243, 236, 225, 0.28)"
            : "rgba(26, 21, 17, 0.24)";
        }

        ctx.fillRect(x, y, barWidth, barHeight);
      }
    };

    resize();
    drawBars(1.2);

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !reducedMotion && rafId === null) {
          rafId = window.requestAnimationFrame(loop);
        } else if (!isVisible && rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(section);

    const loop = () => {
      if (!isVisible || reducedMotion) {
        rafId = null;
        return;
      }
      phase += stateRef.current.isPlaying ? 0.045 : 0.011;
      drawBars(phase);
      rafId = window.requestAnimationFrame(loop);
    };

    const handleResize = () => {
      resize();
      drawBars(phase);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isDark, isMobile, reducedMotion]);

  const handleCanvasPointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      active: true,
    };
  };

  const handleCanvasLeave = () => {
    pointerRef.current.active = false;
  };

  const handlePrev = () => {
    const prevIdx =
      (trackIdx - 1 + CASSETTE_COLLECTION.length) % CASSETTE_COLLECTION.length;
    onSelectTrackId(CASSETTE_COLLECTION[prevIdx].id);
    setElapsed(0);
  };

  const handleNext = () => {
    const nextIdx = (trackIdx + 1) % CASSETTE_COLLECTION.length;
    onSelectTrackId(CASSETTE_COLLECTION[nextIdx].id);
    setElapsed(0);
  };

  return (
    <section
      id="session"
      ref={sectionRef}
      aria-label="Sesi dengar interaktif"
      className="relative flex min-h-[100svh] w-full flex-col justify-between px-6 py-24 sm:px-10 md:px-16 lg:px-24"
    >
      <div className="border-b border-[var(--line)] pb-4 text-xs text-[var(--ink-muted)] md:mr-14">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            Bab <span className="font-accent text-[15px] leading-none text-[var(--accent)]">04</span> · Sesi 30 Detik
          </span>
          <span>Arahkan kursor atau ketuk gelombang suara</span>
        </div>
      </div>

      {/* Main visual stage */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={{ duration: 0.75, ease: CINEMATIC_EASE }}
        className="my-auto flex flex-col justify-center py-10 md:mr-14"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs tracking-wide text-[var(--ink-muted)]">
              <span>{currentTrack.code}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>{currentTrack.genre}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>{currentTrack.city}</span>
            </p>
            <h2 className="font-display mt-2 text-balance text-[clamp(1.95rem,4.8vw,4.4rem)] leading-[0.97] tracking-[-0.03em] text-[var(--ink)]">
              {currentTrack.title}
            </h2>
            <p className="mt-2 text-lg font-medium text-[var(--accent)]">
              {currentTrack.band}
            </p>
          </div>

          <p className="max-w-xs text-sm text-[var(--ink-muted)]">
            Visualisasi interaktif tanpa suara asli — tekan putar untuk menghidupkan irama sesi.
          </p>
        </div>

        {/* Interactive canvas visualizer */}
        <div
          onPointerMove={handleCanvasPointer}
          onPointerDown={handleCanvasPointer}
          onPointerLeave={handleCanvasLeave}
          className="relative mt-10 h-52 w-full cursor-crosshair border-y border-[var(--line)] sm:h-64 md:h-72"
        >
          <canvas
            ref={canvasRef}
            className="h-full w-full"
            aria-label={`Visualizer gelombang suara untuk ${currentTrack.title} oleh ${currentTrack.band}`}
          />
        </div>

        {/* Minimal single glass element: Player Bar */}
        <div className="player-glass mt-8 flex flex-col gap-5 p-4 sm:p-6 md:flex-row md:items-center md:justify-between">
          {/* Controls */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Lagu sebelumnya"
              className="flex h-10 w-10 items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? "Jeda visualisasi sesi" : "Putar visualisasi sesi"}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Lagu berikutnya"
              className="flex h-10 w-10 items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          {/* 30s scrubber */}
          <div className="flex flex-1 flex-col gap-2 md:px-6">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="font-medium text-[var(--ink)]">
                {isPlaying ? "Sesi berjalan" : "Sesi siap diputar"}
              </span>
              <span className="tabular-nums">
                {formatSeconds(elapsed)} / {formatSeconds(SESSION_DURATION)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={SESSION_DURATION}
              step={0.5}
              value={elapsed}
              onChange={(e) => setElapsed(Number(e.target.value))}
              aria-label="Geser posisi sesi 30 detik"
              className="sonora-slider w-full"
            />
          </div>

          {/* Intensity + Save */}
          <div className="flex flex-wrap items-center justify-between gap-5 md:justify-end">
            <label className="flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Kepekaan gelombang</span>
              <input
                type="range"
                min={30}
                max={100}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                aria-label="Kepekaan gelombang visualizer"
                className="sonora-slider w-20"
              />
            </label>

            <button
              type="button"
              onClick={() => onToggleSave(currentTrack.id)}
              aria-pressed={isSaved}
              className={`inline-flex h-10 items-center gap-2 border px-4 text-xs font-medium whitespace-nowrap transition-colors ${
                isSaved
                  ? "border-[var(--accent)] text-[var(--accent)]"
                  : "border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--accent)]"
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Tersimpan</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>Simpan ke kaset</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      <div className="flex items-center justify-between border-t border-[var(--line)] pt-5 text-xs text-[var(--ink-muted)] md:mr-14">
        <span>30 detik cukup untuk tahu sebuah lagu layak disimpan</span>
        <span className="tabular-nums">
          {trackIdx + 1} / {CASSETTE_COLLECTION.length}
        </span>
      </div>
    </section>
  );
}
