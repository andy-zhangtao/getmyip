/**
 * Page atmosphere only — slow, quiet, behind the card.
 * Motions: soft mesh drift + gentle grid wash. Static under prefers-reduced-motion.
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="gmip-ambient pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Base paper wash */}
      <div className="gmip-ambient-base absolute inset-0" />

      {/* Soft tonal mesh (neutral stone / mist — not purple) */}
      <div className="gmip-ambient-mesh absolute inset-[-30%]" />

      {/* Slow geometric field */}
      <div className="gmip-ambient-grid absolute inset-0" />

      {/* Film grain — static texture, no animation */}
      <div className="gmip-ambient-noise absolute inset-0 opacity-[0.035]" />

      {/* Soft vignette so the card stays readable */}
      <div className="gmip-ambient-vignette absolute inset-0" />
    </div>
  )
}
