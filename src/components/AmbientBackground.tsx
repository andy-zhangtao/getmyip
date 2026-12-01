/**
 * Original SVG atmosphere inspired by Hokusai’s Great Wave vocabulary
 * (ukiyo-e claw-foam, stacked swells, distant peak) — not a trace or copy
 * of any museum print. Slow drift only; static under prefers-reduced-motion.
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="gmip-ambient pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="gmip-ambient-base absolute inset-0" />

      <svg
        className="gmip-wave-svg absolute inset-0 size-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="gmipSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9e6ef" />
            <stop offset="55%" stopColor="#c5d5e2" />
            <stop offset="100%" stopColor="#a8becf" />
          </linearGradient>
          <linearGradient id="gmipDeep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0c2740" />
            <stop offset="45%" stopColor="#163a58" />
            <stop offset="100%" stopColor="#1f4d6e" />
          </linearGradient>
          <linearGradient id="gmipMid" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#245978" />
            <stop offset="100%" stopColor="#3a7a96" />
          </linearGradient>
          <linearGradient id="gmipFoam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f7f3ea" />
            <stop offset="100%" stopColor="#e4ddd0" />
          </linearGradient>
        </defs>

        {/* Sky field */}
        <rect width="1440" height="900" fill="url(#gmipSky)" />

        {/* Distant peak — original silhouette, homage only */}
        <g className="gmip-wave-peak" opacity="0.55">
          <path
            fill="#8fa6b8"
            d="M980 420 L1088 268 L1196 420 Z"
          />
          <path
            fill="#eef3f6"
            d="M1058 318 L1088 268 L1118 318 Z"
          />
        </g>

        {/* Far swell band */}
        <g className="gmip-wave-far">
          <path
            fill="url(#gmipMid)"
            opacity="0.55"
            d="M-80 520
               C120 470 280 560 460 510
               C640 460 780 540 980 500
               C1180 460 1360 520 1520 490
               L1520 920 L-80 920 Z"
          />
        </g>

        {/* Main rising swell — left-weighted crest */}
        <g className="gmip-wave-main">
          <path
            fill="url(#gmipDeep)"
            d="M-120 640
               C40 520 160 380 340 320
               C420 290 480 300 520 360
               C560 430 620 520 780 560
               C980 610 1180 580 1520 620
               L1520 960 L-120 960 Z"
          />
          {/* Inner trough shadow */}
          <path
            fill="#071828"
            opacity="0.35"
            d="M40 700
               C180 600 300 520 420 500
               C520 480 600 540 720 600
               C900 680 1100 700 1400 720
               L1400 960 L40 960 Z"
          />
        </g>

        {/* Foam claws along the crest — original claw motifs */}
        <g className="gmip-wave-foam" fill="url(#gmipFoam)">
          <path d="M280 330 C310 290 360 275 400 295 C370 310 340 325 310 350 C300 340 290 335 280 330 Z" />
          <path d="M360 300 C390 255 450 240 500 270 C460 285 420 305 385 340 C375 320 368 310 360 300 Z" />
          <path d="M450 285 C485 245 545 240 585 275 C545 285 505 300 470 330 C462 310 455 295 450 285 Z" />
          <path d="M540 300 C570 270 620 268 655 295 C620 305 585 320 555 350 C548 330 543 312 540 300 Z" />
          <path
            opacity="0.9"
            d="M200 380
               C250 320 330 290 410 300
               C360 340 300 390 250 450
               C230 420 210 400 200 380 Z"
          />
          {/* Foam spray dots */}
          <circle cx="320" cy="270" r="6" opacity="0.85" />
          <circle cx="355" cy="248" r="4.5" opacity="0.75" />
          <circle cx="395" cy="255" r="5" opacity="0.8" />
          <circle cx="430" cy="238" r="3.5" opacity="0.7" />
          <circle cx="470" cy="250" r="4" opacity="0.75" />
          <circle cx="510" cy="242" r="3" opacity="0.65" />
          <circle cx="260" cy="310" r="3.5" opacity="0.7" />
        </g>

        {/* Foreground ink curl */}
        <g className="gmip-wave-curl" fill="#0a1f33" opacity="0.88">
          <path
            d="M-40 780
               C120 700 220 660 340 680
               C460 700 540 760 700 790
               C900 830 1100 800 1520 840
               L1520 960 L-40 960 Z"
          />
        </g>

        {/* Thin ukiyo-e contour lines */}
        <g
          fill="none"
          stroke="#f7f3ea"
          strokeWidth="1.25"
          opacity="0.28"
          className="gmip-wave-lines"
        >
          <path d="M60 620 C200 540 320 480 460 470 C600 460 720 520 880 560" />
          <path d="M20 700 C180 620 300 560 450 550 C620 540 780 590 980 630" />
          <path d="M240 400 C320 350 420 330 500 350" />
        </g>
      </svg>

      {/* Center scrim — keeps the card legible over bold ink */}
      <div className="gmip-ambient-scrim absolute inset-0" />
      <div className="gmip-ambient-vignette absolute inset-0" />
    </div>
  )
}
