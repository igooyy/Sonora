import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { Bookmark, Check, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { CASSETTE_COLLECTION } from "../../data/sonoraData";
import { SOFT_SPRING } from "../../lib/motionConfig";
import CassetteArtwork from "../ui/CassetteArtwork";

export default function GalleryScene({
  isMobile,
  reducedMotion,
  savedIds,
  onToggleSave,
  onPlayTrack,
}) {
  const sectionRef = useRef(null);
  const [manualOffset, setManualOffset] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, SOFT_SPRING);

  const maxShiftPercent = isMobile ? -78 : -64;
  const x = useTransform(
    smoothProgress,
    [0, 1],
    ["0%", `${maxShiftPercent}%`]
  );

  const handleStep = (direction) => {
    setManualOffset((prev) => {
      const next = prev + direction;
      return Math.max(-2, Math.min(2, next));
    });
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      aria-label="Galeri kaset band indie"
      className={`relative w-full ${
        isMobile ? "h-[245vh]" : "h-[330vh]"
      }`}
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden py-20">
        {/* Header bar */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 px-6 sm:px-10 md:mr-14 md:px-16 lg:px-24">
          <div>
            <p className="text-xs tracking-wide text-[var(--ink-muted)]">
              Bab <span className="font-accent text-[15px] leading-none text-[var(--accent)]">03</span> · Koleksi Kaset
            </p>
            <h2 className="font-display mt-2 text-balance text-[clamp(1.85rem,4.1vw,3.8rem)] leading-[0.98] tracking-[-0.03em] text-[var(--ink)]">
              Enam rekaman, satu rak{" "}
              <span className="font-accent pr-1 text-[1.12em] font-normal text-[var(--accent)]">
                malam.
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-5">
            <span className="tabular-nums text-xs text-[var(--ink-muted)]">
              Tersimpan: <strong className="text-[var(--ink)]">{savedIds.length}</strong> / {CASSETTE_COLLECTION.length}
            </span>

            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Geser kaset ke kiri"
                className="flex h-10 w-10 items-center justify-center border border-[var(--line)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Geser kaset ke kanan"
                className="flex h-10 w-10 items-center justify-center border border-[var(--line)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal cassette track */}
        <div className="relative w-full overflow-hidden px-6 sm:px-10 md:px-16 lg:px-24">
          <motion.div
            animate={
              reducedMotion
                ? undefined
                : { x: manualOffset * (isMobile ? 90 : 180) }
            }
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="will-change-transform"
          >
            <motion.div
              style={{
                x: reducedMotion ? 0 : x,
              }}
              className={`flex gap-7 will-change-transform sm:gap-10 ${
                reducedMotion ? "overflow-x-auto pb-4" : "w-max"
              }`}
            >
            {CASSETTE_COLLECTION.map((item) => {
              const isSaved = savedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="group relative flex w-[280px] shrink-0 flex-col border border-[var(--line)] p-4 transition-transform duration-300 hover:-translate-y-1.5 sm:w-[340px] sm:p-5"
                  style={{
                    backgroundColor: item.shellColor,
                    boxShadow: "var(--stage-shadow)",
                  }}
                >
                  {/* Cassette label stripe */}
                  <div
                    className="flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold tracking-wide"
                    style={{
                      backgroundColor: item.stripeColor,
                      color: item.inkOnStripe,
                    }}
                  >
                    <span className="tabular-nums">{item.code}</span>
                    <span>{item.city}</span>
                  </div>

                  {/* Cassette illustration window */}
                  <div className="relative mt-3 h-[165px] w-full overflow-hidden border border-white/10 sm:h-[188px]">
                    <CassetteArtwork
                      motif={item.motif}
                      primary={item.stripeColor}
                      secondary={item.secondaryColor}
                      bg={item.shellColor}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                    />

                    {/* Realistic twin tape reel cutout strip */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-3 left-1/2 flex h-11 w-[74%] -translate-x-1/2 items-center justify-between border border-white/25 bg-black/70 px-4"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#f3ece1]/75">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#f3ece1]/80" />
                      </span>
                      <span className="h-[2px] flex-1 mx-3 bg-[#f3ece1]/25" />
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#f3ece1]/75">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#f3ece1]/80" />
                      </span>
                    </div>
                  </div>

                  {/* Track info */}
                  <div className="mt-4 flex flex-1 flex-col justify-between text-[#f3ece1]">
                    <div>
                      <p className="text-[11px] text-[#f3ece1]/65">
                        {item.genre} · {item.year} · {item.duration}
                      </p>
                      <h3 className="font-display mt-1.5 text-[1.35rem] leading-[1.06] tracking-[-0.025em]">
                        {item.title}
                      </h3>
                      <p
                        className="mt-0.5 text-sm font-medium"
                        style={{ color: item.stripeColor }}
                      >
                        {item.band}
                      </p>
                      <p className="mt-3 text-xs leading-relaxed text-[#f3ece1]/72">
                        {item.note}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-3.5">
                      <button
                        type="button"
                        onClick={() => onPlayTrack(item.id)}
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#f3ece1] transition-colors hover:text-[var(--accent)]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Dengar sesi</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleSave(item.id)}
                        aria-pressed={isSaved}
                        className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
                        style={{
                          color: isSaved ? item.stripeColor : "rgba(243,236,225,0.75)",
                        }}
                      >
                        {isSaved ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Tersimpan</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-3.5 w-3.5" />
                            <span>Simpan kaset</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom hint */}
        <div className="mt-8 flex items-center justify-between px-6 text-xs text-[var(--ink-muted)] sm:px-10 md:mr-14 md:px-16 lg:px-24">
          <span>Geser terus ke bawah untuk melintasi rak kaset</span>
          <span className="tabular-nums">SN-01 — SN-06</span>
        </div>
      </div>
    </section>
  );
}
