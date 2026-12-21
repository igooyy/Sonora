import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Check, MapPin, Ticket } from "lucide-react";
import { GIG_SCHEDULE } from "../../data/sonoraData";
import { CINEMATIC_EASE, REVEAL_VIEWPORT } from "../../lib/motionConfig";

const CITIES = ["Semua", "Jakarta", "Bandung", "Yogyakarta", "Surabaya", "Makassar", "Denpasar"];

export default function GigMapScene({ reducedMotion, markedGigIds, onToggleGig }) {
  const [selectedCity, setSelectedCity] = useState("Semua");

  const visibleGigs = useMemo(() => {
    if (selectedCity === "Semua") return GIG_SCHEDULE;
    return GIG_SCHEDULE.filter((gig) => gig.city === selectedCity);
  }, [selectedCity]);

  return (
    <section
      id="gigs"
      aria-label="Jadwal gig lokal"
      className="relative flex min-h-[100svh] w-full flex-col justify-center px-6 py-24 sm:px-10 md:px-16 lg:px-24"
    >
      <div className="md:mr-14">
        <div className="flex flex-col gap-6 border-b border-[var(--line)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs tracking-wide text-[var(--ink-muted)]">
              Bab <span className="font-accent text-[15px] leading-none text-[var(--accent)]">05</span> · Peta Panggung Lokal
            </p>
            <h2 className="font-display mt-2 text-balance text-[clamp(1.9rem,4.3vw,3.9rem)] leading-[0.98] tracking-[-0.03em] text-[var(--ink)]">
              Sobek tiket, sampai jumpa di depan{" "}
              <span className="font-accent pr-1 text-[1.12em] font-normal text-[var(--accent)]">
                panggung.
              </span>
            </h2>
          </div>

          <p className="tabular-nums text-xs text-[var(--ink-muted)]">
            {markedGigIds.length} gig ditandai
          </p>
        </div>

        {/* Interactive city filter buttons */}
        <div
          role="group"
          aria-label="Saring jadwal gig berdasarkan kota"
          className="mt-7 flex flex-wrap gap-2"
        >
          {CITIES.map((city) => {
            const isActive = selectedCity === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                aria-pressed={isActive}
                className={`h-10 whitespace-nowrap border px-4 text-xs font-medium transition-colors duration-200 ${
                  isActive
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "border-[var(--line)] bg-transparent text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                }`}
              >
                {city}
              </button>
            );
          })}
        </div>

        {/* Perforated concert ticket stack */}
        <div className="mt-10 flex flex-col gap-5">
          {visibleGigs.map((gig, index) => {
            const isMarked = markedGigIds.includes(gig.id);
            return (
              <motion.article
                key={gig.id}
                initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{
                  duration: 0.65,
                  delay: Math.min(index * 0.06, 0.28),
                  ease: CINEMATIC_EASE,
                }}
                className="ticket-notch-row md:ticket-notch-horizontal relative flex flex-col overflow-hidden border border-[var(--line)] bg-[var(--surface)] transition-colors duration-200 hover:border-[var(--line-strong)] md:flex-row md:items-stretch"
                style={{ "--stub-offset": "196px" }}
              >
                {/* Date column */}
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--line)] px-6 py-5 md:w-36 md:shrink-0 md:flex-col md:justify-center md:border-b-0 md:border-r md:px-6 md:text-center">
                  <span className="font-accent tabular-nums text-5xl leading-none text-[var(--accent)] sm:text-[3.5rem]">
                    {gig.day}
                  </span>
                  <div className="flex items-baseline gap-2 md:flex-col md:items-center md:gap-0.5">
                    <span className="text-sm font-semibold text-[var(--ink)]">
                      {gig.month} {gig.year}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {gig.weekday}
                    </span>
                  </div>
                </div>

                {/* Main ticket body */}
                <div className="flex flex-1 flex-col justify-center px-6 py-5 sm:px-8">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--ink)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      {gig.city}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{gig.time}</span>
                    <span aria-hidden="true">·</span>
                    <span>{gig.status}</span>
                  </div>

                  <h3 className="font-display mt-2 text-xl leading-[1.08] tracking-[-0.025em] text-[var(--ink)] sm:text-2xl">
                    {gig.venue}
                  </h3>

                  <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                    {gig.lineup}
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    {gig.address}
                  </p>
                </div>

                {/* Perforated stub */}
                <div className="ticket-divider-h md:ticket-divider-v flex flex-row items-center justify-between gap-4 bg-[var(--surface-elevated)] px-6 py-5 md:w-[208px] md:shrink-0 md:flex-col md:items-start md:justify-center">
                  <div>
                    <p className="tabular-nums text-[11px] tracking-wide text-[var(--ink-muted)]">
                      Kursi {gig.seatCode}
                    </p>
                    <p className="tabular-nums mt-0.5 text-lg font-semibold text-[var(--ink)]">
                      {gig.price}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleGig(gig.id)}
                    aria-pressed={isMarked}
                    className={`inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap border px-4 text-xs font-semibold transition-colors duration-200 md:w-full ${
                      isMarked
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "border-[var(--ink)] bg-transparent text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    }`}
                  >
                    {isMarked ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Hadir dicatat</span>
                      </>
                    ) : (
                      <>
                        <Ticket className="h-3.5 w-3.5" />
                        <span>Tandai hadir</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
