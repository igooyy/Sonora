import { motion, useSpring } from "motion/react";
import { SOFT_SPRING } from "../../lib/motionConfig";

export default function ChapterRail({
  chapters,
  activeIndex,
  scrollProgress,
  onSelectChapter,
}) {
  const smoothScale = useSpring(scrollProgress, SOFT_SPRING);
  const currentChapter = chapters[activeIndex] ?? chapters[0];

  return (
    <>
      {/* Desktop right-side vertical rail */}
      <nav
        aria-label="Navigasi adegan"
        className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-5 md:flex lg:right-9"
      >
        <div className="relative flex flex-col items-end gap-4 pr-4">
          {/* Background thin rail track */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 right-0 top-0 w-px bg-[var(--line)]"
          />
          {/* Live scroll progress line */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: smoothScale, transformOrigin: "top" }}
            className="absolute bottom-0 right-0 top-0 w-px bg-[var(--accent)]"
          />

          {chapters.map((chapter, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onSelectChapter(chapter.id)}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Bab ${chapter.number}: ${chapter.label}`}
                className="group flex items-center gap-2.5 text-right transition-colors duration-200 focus-visible:outline-offset-4"
              >
                <span
                  className={`hidden whitespace-nowrap text-[11px] tracking-wide transition-opacity duration-200 lg:inline ${
                    isActive
                      ? "text-[var(--ink)] opacity-100"
                      : "text-[var(--ink-muted)] opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {chapter.label}
                </span>
                <span
                  className={`font-accent tabular-nums text-[16px] leading-none transition-colors duration-200 ${
                    isActive
                      ? "text-[var(--accent)]"
                      : "text-[var(--ink-muted)] group-hover:text-[var(--ink)]"
                  }`}
                >
                  {chapter.number}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile bottom ultra-thin progress indicator (well below 15% height cap) */}
      <div
        aria-label="Progres adegan"
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between border-t border-[var(--line)] bg-[var(--bg)]/90 px-4 py-2 backdrop-blur-sm md:hidden"
      >
        <div className="flex items-center gap-2 text-[11px] tracking-wide text-[var(--ink-muted)]">
          <span className="font-accent tabular-nums text-[15px] leading-none text-[var(--accent)]">
            {currentChapter.number}
          </span>
          <span aria-hidden="true">/</span>
          <span className="font-accent tabular-nums text-[14px] leading-none">
            0{chapters.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[var(--ink)]">{currentChapter.label}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            const nextIdx = (activeIndex + 1) % chapters.length;
            onSelectChapter(chapters[nextIdx].id);
          }}
          className="whitespace-nowrap text-[11px] font-medium text-[var(--ink)] underline decoration-[var(--line-strong)] underline-offset-4"
        >
          {activeIndex === chapters.length - 1 ? "Ke awal" : "Berikutnya"}
        </button>

        {/* Bottom hairline progress bar */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--line)]"
        >
          <motion.div
            style={{ scaleX: smoothScale, transformOrigin: "left" }}
            className="h-full w-full bg-[var(--accent)]"
          />
        </div>
      </div>
    </>
  );
}
