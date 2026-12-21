import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { TESTIMONIALS } from "../../data/sonoraData";
import { CINEMATIC_EASE } from "../../lib/motionConfig";

export default function TestimonialScene({ isMobile, reducedMotion }) {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualLock, setManualLock] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (manualLock) return;
    if (latest < 0.34) setActiveIndex(0);
    else if (latest < 0.68) setActiveIndex(1);
    else setActiveIndex(2);
  });

  const current = TESTIMONIALS[activeIndex];

  const handleSelect = (idx) => {
    setManualLock(true);
    setActiveIndex(idx);
    window.setTimeout(() => setManualLock(false), 1800);
  };

  return (
    <section
      id="quotes"
      ref={sectionRef}
      aria-label="Kutipan pendengar dan musisi"
      className={`relative w-full ${
        isMobile ? "h-[165vh]" : "h-[235vh]"
      }`}
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between px-6 py-24 sm:px-10 md:px-16 lg:px-24">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4 text-xs text-[var(--ink-muted)] md:mr-14">
          <span>
            Bab <span className="font-accent text-[15px] leading-none text-[var(--accent)]">06</span> · Suara Mereka
          </span>
          <span className="font-accent tabular-nums text-[16px] leading-none text-[var(--ink)]">
            0{activeIndex + 1} / 0{TESTIMONIALS.length}
          </span>
        </div>

        {/* Fullscreen typographic crossfade — zero cards */}
        <div className="my-auto flex max-w-5xl flex-col justify-center py-8 md:mr-14">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={current.id}
              initial={reducedMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -18 }}
              transition={{ duration: 0.72, ease: CINEMATIC_EASE }}
              className="m-0"
            >
              <span
                aria-hidden="true"
                className="font-accent block text-6xl leading-[0.75] text-[var(--accent)] sm:text-7xl"
              >
                &ldquo;
              </span>
              <p className="font-display mt-3 text-balance text-[clamp(1.45rem,3.5vw,3.2rem)] leading-[1.08] tracking-[-0.026em] text-[var(--ink)]">
                {current.quote}
              </p>

              <footer className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-muted)]">
                <strong className="font-semibold text-[var(--ink)]">
                  {current.author}
                </strong>
                <span aria-hidden="true">·</span>
                <span>{current.role}</span>
                <span aria-hidden="true">·</span>
                <span>{current.city}</span>
              </footer>
            </motion.blockquote>
          </AnimatePresence>
        </div>

        {/* Minimal quote switcher */}
        <div
          role="tablist"
          aria-label="Pilih kutipan"
          className="flex flex-wrap items-center gap-6 border-t border-[var(--line)] pt-5 md:mr-14"
        >
          {TESTIMONIALS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelect(idx)}
                className={`flex items-center gap-2 text-xs transition-colors ${
                  isSelected
                    ? "font-semibold text-[var(--accent)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span className="font-accent tabular-nums text-[16px] leading-none">
                  0{idx + 1}
                </span>
                <span className="hidden sm:inline">{item.author}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
