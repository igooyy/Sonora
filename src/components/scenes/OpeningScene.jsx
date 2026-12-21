import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { CINEMATIC_EASE } from "../../lib/motionConfig";

const HEADLINE_LINES = [
  ["Dengar", "yang", "belum"],
  ["didengar", "siapa-siapa."],
];

export default function OpeningScene({
  isDark,
  isMobile,
  reducedMotion,
  onStartListening,
}) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const headlineY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, isMobile ? -40 : -110]
  );
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0]);
  const waveScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const waveOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = null;
    let isVisible = true;
    let phase = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawWave = (timePhase) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;

      ctx.clearRect(0, 0, width, height);
      const midY = height * 0.5;
      const primaryColor = isDark
        ? "rgba(232, 156, 70, 0.62)"
        : "rgba(204, 68, 32, 0.58)";
      const secondaryColor = isDark
        ? "rgba(83, 169, 174, 0.34)"
        : "rgba(31, 108, 114, 0.32)";
      const fineLine = isDark
        ? "rgba(243, 236, 225, 0.14)"
        : "rgba(26, 21, 17, 0.16)";

      // Baseline horizon
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.strokeStyle = fineLine;
      ctx.lineWidth = 1;
      ctx.stroke();

      const layers = isMobile
        ? [
            { amp: 24, freq: 0.012, speed: 1, color: primaryColor, width: 1.6 },
            { amp: 14, freq: 0.018, speed: -0.7, color: secondaryColor, width: 1.1 },
          ]
        : [
            { amp: 46, freq: 0.0085, speed: 1, color: primaryColor, width: 1.9 },
            { amp: 28, freq: 0.013, speed: -0.8, color: secondaryColor, width: 1.3 },
            { amp: 15, freq: 0.02, speed: 1.4, color: fineLine, width: 1 },
          ];

      layers.forEach((layer, layerIndex) => {
        ctx.beginPath();
        const step = isMobile ? 6 : 4;
        for (let x = 0; x <= width; x += step) {
          const norm = x / width;
          const envelope = Math.sin(norm * Math.PI);
          const y =
            midY +
            Math.sin(x * layer.freq + timePhase * layer.speed + layerIndex) *
              layer.amp *
              envelope +
            Math.cos(x * layer.freq * 2.1 - timePhase * 0.65) *
              (layer.amp * 0.28) *
              envelope;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = layer.width;
        ctx.stroke();
      });
    };

    resize();
    drawWave(0.8);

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
      phase += isMobile ? 0.022 : 0.028;
      drawWave(phase);
      rafId = window.requestAnimationFrame(loop);
    };

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }

    const handleResize = () => {
      resize();
      drawWave(phase);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isDark, isMobile, reducedMotion]);

  let wordIndex = 0;

  return (
    <section
      id="opening"
      ref={sectionRef}
      aria-label="Pembuka Sonora"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip px-6 pb-20 pt-28 sm:px-10 md:px-16 md:pb-16 lg:px-24"
    >
      {/* Top quiet intro cue */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
        className="relative z-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-wide text-[var(--ink-muted)]"
      >
        <span className="font-medium text-[var(--accent)]">Dengar.</span>
        <span aria-hidden="true">·</span>
        <span>Ruang dengar musik indie Indonesia</span>
        <span aria-hidden="true" className="hidden sm:inline">
          ·
        </span>
        <span className="hidden sm:inline">Sesi 30 detik, kaset pribadi, gig lokal</span>
      </motion.div>

      {/* Live soundwave canvas backdrop */}
      <motion.div
        style={{ scale: reducedMotion ? 1 : waveScale, opacity: waveOpacity }}
        className="pointer-events-none absolute inset-x-0 top-1/2 z-0 h-56 -translate-y-1/2 sm:h-72 md:h-96"
      >
        <canvas
          ref={canvasRef}
          className="h-full w-full"
          aria-hidden="true"
        />
      </motion.div>

      {/* Center monumental kinetic headline */}
      <motion.div
        style={{
          y: reducedMotion ? 0 : headlineY,
          opacity: reducedMotion ? 1 : headlineOpacity,
        }}
        className="relative z-10 my-auto py-8 will-change-transform md:pr-16"
      >
        <h1 className="font-display text-balance text-[clamp(2.35rem,7.8vw,7.4rem)] leading-[0.96] tracking-[-0.035em] text-[var(--ink)]">
          {HEADLINE_LINES.map((line, lineIdx) => (
            <span key={lineIdx} className="-mb-[0.06em] block overflow-hidden pb-[0.14em]">
              {line.map((word) => {
                const delay = 0.16 + wordIndex * 0.085;
                wordIndex += 1;
                const isAccentWord = word === "siapa-siapa.";
                return (
                  <motion.span
                    key={`${lineIdx}-${word}`}
                    initial={reducedMotion ? false : { y: "105%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.9,
                      delay,
                      ease: CINEMATIC_EASE,
                    }}
                    className={`mr-[0.2em] inline-block last:mr-0 ${
                      isAccentWord
                        ? "font-accent pr-[0.06em] text-[1.08em] leading-[0.95] text-[var(--accent)]"
                        : ""
                    }`}
                  >
                    {word}
                  </motion.span>
                );
              })}
            </span>
          ))}
        </h1>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.62, ease: CINEMATIC_EASE }}
          className="mt-7 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg"
        >
          Di garasi Bandung, teras Yogyakarta, hingga tepi kali Surabaya — lagu-lagu kecil sedang menunggu telinga yang tidak terburu-buru.
        </motion.p>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.82, ease: CINEMATIC_EASE }}
          className="mt-10 flex flex-wrap items-center gap-6"
        >
          <button
            type="button"
            onClick={onStartListening}
            className="group inline-flex h-14 items-center gap-3.5 bg-[var(--accent)] px-8 text-base font-semibold whitespace-nowrap text-[var(--accent-ink)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Mulai dengar</span>
            <ArrowDown
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1"
              strokeWidth={2.2}
            />
          </button>

          <span className="text-xs tracking-wide text-[var(--ink-muted)]">
            Gulir perlahan untuk masuk ke adegan berikutnya
          </span>
        </motion.div>
      </motion.div>

      {/* Bottom editorial poster line */}
      <div className="relative z-10 flex items-end justify-between border-t border-[var(--line)] pt-5 text-xs text-[var(--ink-muted)] md:mr-14">
        <span>
          Bab <span className="font-accent text-[15px] leading-none text-[var(--accent)]">01</span> · Pembuka
        </span>
        <span className="tabular-nums">06 kota · 30 detik per sesi</span>
      </div>
    </section>
  );
}
