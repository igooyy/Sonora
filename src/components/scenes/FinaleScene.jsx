import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { CHAPTERS } from "../../data/sonoraData";
import { CINEMATIC_EASE, SOFT_SPRING } from "../../lib/motionConfig";

export default function FinaleScene({
  isMobile,
  reducedMotion,
  savedCount,
  onSelectChapter,
}) {
  const sectionRef = useRef(null);
  const [formOpen, setFormOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, SOFT_SPRING);

  const wordScale = useTransform(
    smoothProgress,
    [0, 0.52, 0.88],
    isMobile ? [0.82, 1.35, 1.55] : [0.76, 1.65, 2.25]
  );
  const wordOpacity = useTransform(
    smoothProgress,
    [0, 0.35, 0.72],
    [0.95, 0.22, 0]
  );
  const ctaOpacity = useTransform(smoothProgress, [0.42, 0.68], [0, 1]);
  const ctaY = useTransform(smoothProgress, [0.42, 0.68], [32, 0]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Masukkan alamat email yang valid untuk undangan sesi.");
      return;
    }
    setError("");
    setSubmitted(true);
  };

  return (
    <div id="finale" className="relative w-full">
      <section
        ref={sectionRef}
        aria-label="Penutup Sonora"
        className={`relative w-full ${
          isMobile ? "h-[165vh]" : "h-[225vh]"
        }`}
      >
        <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-6 text-center sm:px-10">
          {/* Giant scaling word */}
          {!reducedMotion && (
            <motion.p
              aria-hidden="true"
              style={{ scale: wordScale, opacity: wordOpacity }}
              className="font-display pointer-events-none select-none text-[clamp(3.35rem,15.5vw,15rem)] leading-[0.95] tracking-[-0.04em] text-[var(--accent)] will-change-transform"
            >
              SONORA
            </motion.p>
          )}

          {/* Converged Finale CTA */}
          <motion.div
            style={
              reducedMotion ? undefined : { opacity: ctaOpacity, y: ctaY }
            }
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          >
            <p className="text-xs tracking-wide text-[var(--ink-muted)]">
              Bab <span className="font-accent text-[15px] leading-none text-[var(--accent)]">07</span> · Panggung berikutnya menunggumu
            </p>

            <h2 className="font-display mt-4 max-w-4xl text-balance text-[clamp(2.1rem,5.8vw,5.4rem)] leading-[0.96] tracking-[-0.032em] text-[var(--ink)]">
              Jangan tunggu lagu ini jadi{" "}
              <span className="font-accent pr-1 text-[1.1em] font-normal text-[var(--accent)]">
                ramai.
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {savedCount > 0
                ? `${savedCount} kaset sudah tersimpan di rak pribadimu. Buka akses penuh Sonora saat pintu pertama dibuka.`
                : "Dapatkan undangan lebih awal ke sesi 30 detik eksklusif, rak kaset pribadi, dan kabar gig kota terdekat."}
            </p>

            {!formOpen && !submitted && (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="group mt-9 inline-flex h-14 items-center gap-3.5 bg-[var(--accent)] px-9 text-base font-semibold whitespace-nowrap text-[var(--accent-ink)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Dengerin sekarang</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            )}

            {formOpen && !submitted && (
              <motion.form
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: CINEMATIC_EASE }}
                onSubmit={handleSubmit}
                noValidate
                className="mt-9 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-start"
              >
                <div className="flex flex-1 flex-col text-left">
                  <label htmlFor="sonora-email" className="sr-only">
                    Alamat email
                  </label>
                  <input
                    id="sonora-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    className="h-12 w-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  {error && (
                    <span
                      role="alert"
                      className="mt-1.5 text-xs text-[var(--accent)]"
                    >
                      {error}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  className="h-12 shrink-0 bg-[var(--accent)] px-6 text-sm font-semibold whitespace-nowrap text-[var(--accent-ink)] transition-opacity hover:opacity-90"
                >
                  Kirim undangan
                </button>
              </motion.form>
            )}

            {submitted && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: CINEMATIC_EASE }}
                role="status"
                className="mt-9 inline-flex items-center gap-3 border border-[var(--accent)] px-6 py-4 text-sm text-[var(--ink)]"
              >
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>
                  Tercatat untuk <strong>{email}</strong>. Sampai jumpa di sesi pertama.
                </span>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Minimalist quiet footer */}
      <footer className="relative z-10 border-t border-[var(--line)] px-6 pb-20 pt-10 text-xs text-[var(--ink-muted)] sm:px-10 md:px-16 md:pb-12 lg:px-24">
        <div className="flex flex-col justify-between gap-6 md:mr-14 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <span className="font-display text-base tracking-[-0.03em] text-[var(--ink)]">
              SONORA
            </span>
            <span aria-hidden="true">·</span>
            <span>Panggung penemuan musik indie Indonesia</span>
          </div>

          <nav
            aria-label="Tautan bab"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            {CHAPTERS.slice(0, 6).map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className="whitespace-nowrap transition-colors hover:text-[var(--ink)]"
              >
                {ch.label}
              </button>
            ))}
          </nav>

          <p className="tabular-nums">&copy; 2026 Sonora</p>
        </div>
      </footer>
    </div>
  );
}
