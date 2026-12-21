import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Play } from "lucide-react";
import { RECORD_TRACKS } from "../../data/sonoraData";
import { CINEMATIC_EASE, SOFT_SPRING } from "../../lib/motionConfig";
import CassetteArtwork from "../ui/CassetteArtwork";

export default function RecordScene({ isMobile, reducedMotion, onPlayTrack }) {
  const containerRef = useRef(null);
  const [activeTrackIdx, setActiveTrackIdx] = useState(0);
  const [manualLock, setManualLock] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, SOFT_SPRING);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (manualLock) return;
    if (latest < 0.36) setActiveTrackIdx(0);
    else if (latest < 0.7) setActiveTrackIdx(1);
    else setActiveTrackIdx(2);
  });

  // Slide vinyl out of sleeve smoothly on scroll
  const discX = useTransform(
    smoothProgress,
    [0, 0.25, 0.85, 1],
    isMobile ? ["0%", "26%", "32%", "22%"] : ["2%", "52%", "64%", "48%"]
  );
  const discRotate = useTransform(
    smoothProgress,
    [0, 1],
    isMobile ? [0, 180] : [0, 320]
  );
  const sleeveRotateY = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    isMobile ? [0, 0, 0] : [-10, -4, 6]
  );
  const sleeveScale = useTransform(smoothProgress, [0, 0.5, 1], [0.94, 1, 0.96]);

  const activeTrack = RECORD_TRACKS[activeTrackIdx];

  const handlePointerMove = (event) => {
    if (isMobile || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * 10,
      ry: px * 12,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const selectTrack = (index) => {
    setManualLock(true);
    setActiveTrackIdx(index);
    window.setTimeout(() => setManualLock(false), 1800);
  };

  return (
    <section
      id="record"
      ref={containerRef}
      aria-label="Adegan piringan hitam"
      className={`relative w-full ${
        isMobile ? "h-[175vh]" : "h-[250vh]"
      }`}
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden px-6 py-20 sm:px-10 md:px-16 lg:px-24"
      >
        {/* Top chapter line */}
        <div className="mb-8 flex items-center justify-between border-b border-[var(--line)] pb-4 text-xs text-[var(--ink-muted)] md:mr-14">
          <span>
            Bab <span className="font-accent text-[15px] leading-none text-[var(--accent)]">02</span> · Piringan
          </span>
          <span className="tabular-nums">
            Gulir untuk menarik piringan keluar
          </span>
        </div>

        <div className="grid w-full grid-cols-1 items-center gap-10 md:mr-14 lg:grid-cols-12 lg:gap-12">
          {/* Left: Track narrative & selector */}
          <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTrack.id}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
              >
                <p className="text-xs tracking-wide text-[var(--ink-muted)]">
                  <span>{activeTrack.side}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{activeTrack.city}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums">{activeTrack.year}</span>
                </p>

                <h2 className="font-display mt-3 text-balance text-[clamp(1.95rem,4.3vw,4.1rem)] leading-[0.98] tracking-[-0.03em] text-[var(--ink)]">
                  {activeTrack.title}
                </h2>

                <p className="mt-3 text-lg font-medium text-[var(--accent)]">
                  {activeTrack.band}
                </p>

                <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                  {activeTrack.line}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => onPlayTrack(activeTrack.id)}
                    className="inline-flex h-11 items-center gap-2.5 border border-[var(--ink)] px-5 text-sm font-medium whitespace-nowrap text-[var(--ink)] transition-colors duration-200 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Putar di sesi</span>
                  </button>
                  <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                    {activeTrack.genre} · {activeTrack.bpm}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Track index switcher */}
            <div
              role="tablist"
              aria-label="Pilih piringan"
              className="mt-10 flex items-center gap-6 border-t border-[var(--line)] pt-5"
            >
              {RECORD_TRACKS.map((track, idx) => {
                const isSelected = idx === activeTrackIdx;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectTrack(idx)}
                    className={`group flex flex-col items-start gap-1 text-left transition-colors ${
                      isSelected
                        ? "text-[var(--ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <span
                      className={`font-accent tabular-nums text-[17px] leading-none ${
                        isSelected ? "text-[var(--accent)]" : ""
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="whitespace-nowrap text-xs">
                      {track.band}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: CSS 3D Sleeve + Sliding Vinyl Record */}
          <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-7">
            <div
              className="relative flex aspect-square w-[250px] items-center justify-start sm:w-[320px] lg:w-[380px] lg:-translate-x-12"
              style={{ perspective: "1200px" }}
            >
              <motion.div
                style={{
                  rotateY: reducedMotion ? 0 : sleeveRotateY,
                  scale: reducedMotion ? 1 : sleeveScale,
                  transformStyle: "preserve-3d",
                }}
                animate={
                  reducedMotion
                    ? undefined
                    : { rotateX: tilt.rx, rotateZ: tilt.ry * 0.12 }
                }
                transition={{ duration: 0.45, ease: CINEMATIC_EASE }}
                className="relative h-full w-full will-change-transform"
              >
                {/* Sliding 3D Vinyl Disc behind sleeve */}
                <motion.div
                  style={{
                    x: reducedMotion ? (isMobile ? "22%" : "50%") : discX,
                    rotate: reducedMotion ? 0 : discRotate,
                  }}
                  aria-hidden="true"
                  className="vinyl-disc absolute inset-[3%] rounded-full will-change-transform"
                >
                  {/* Specular light sheen */}
                  <div className="vinyl-sheen absolute inset-0 rounded-full" />

                  {/* Inner label */}
                  <div
                    className="absolute left-1/2 top-1/2 flex h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-white/20 p-2 text-center transition-colors duration-500"
                    style={{ backgroundColor: activeTrack.labelColor }}
                  >
                    <span className="text-[8px] tracking-widest text-[#faf4ea]/90 sm:text-[9px]">
                      SONORA
                    </span>
                    <span className="mt-0.5 line-clamp-1 font-display text-[10px] leading-tight text-[#faf4ea] sm:text-xs">
                      {activeTrack.band}
                    </span>
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#0b0908] ring-2 ring-[#faf4ea]/35 sm:h-3 sm:w-3" />
                  </div>
                </motion.div>

                {/* Front LP Sleeve */}
                <div
                  className="relative z-10 flex h-full w-full flex-col justify-between overflow-hidden border border-[var(--line-strong)] p-5 transition-colors duration-500 sm:p-6"
                  style={{
                    backgroundColor: activeTrack.sleeveBg,
                    boxShadow: "var(--stage-shadow)",
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] tracking-wide text-[#f3ece1]/75">
                    <span>{activeTrack.side}</span>
                    <span className="tabular-nums">{activeTrack.year}</span>
                  </div>

                  {/* Bespoke inline SVG sleeve artwork */}
                  <div className="my-4 flex-1 overflow-hidden border border-white/10">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTrack.id}
                        initial={reducedMotion ? false : { opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reducedMotion ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
                        className="h-full w-full"
                      >
                        <CassetteArtwork
                          motif={activeTrack.motif}
                          primary={activeTrack.sleeveAccent}
                          secondary={activeTrack.labelColor}
                          bg={activeTrack.sleeveBg}
                          className="h-full w-full object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div>
                    <p className="font-display text-lg leading-tight tracking-[-0.025em] text-[#f3ece1] sm:text-xl">
                      {activeTrack.band}
                    </p>
                    <p className="mt-1 text-xs text-[#f3ece1]/75">
                      {activeTrack.title}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
