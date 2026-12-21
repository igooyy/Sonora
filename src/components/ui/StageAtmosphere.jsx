export default function StageAtmosphere({ isMobile, reducedMotion }) {
  const shouldDrift = isMobile && !reducedMotion;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Dynamic spotlight layer */}
      <div
        className={`stage-spotlight absolute -inset-12 ${
          shouldDrift ? "stage-spotlight-drift" : ""
        }`}
      />

      {/* Subtle cinematic vignette */}
      <div className="stage-vignette absolute inset-0" />

      {/* Static film grain texture */}
      <div className="film-grain absolute inset-0" />

      {/* Thin gig-poster hairline frame */}
      <div className="absolute inset-3 border border-[var(--line)] opacity-55 sm:inset-5" />
    </div>
  );
}
