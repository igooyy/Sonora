export default function CassetteArtwork({
  motif,
  primary = "#e89c46",
  secondary = "#c14d33",
  bg = "#1a1411",
  className = "h-full w-full",
}) {
  switch (motif) {
    case "lamp":
      return (
        <svg viewBox="0 0 280 180" className={className} aria-hidden="true">
          <rect width="280" height="180" fill={bg} />
          <polygon
            points="140,26 52,180 228,180"
            fill={primary}
            fillOpacity="0.22"
          />
          <polygon
            points="140,26 92,180 188,180"
            fill={primary}
            fillOpacity="0.24"
          />
          <line
            x1="140"
            y1="0"
            x2="140"
            y2="34"
            stroke={primary}
            strokeWidth="2"
          />
          <path d="M116 42 Q140 20 164 42 Z" fill={secondary} />
          <circle cx="140" cy="46" r="8" fill={primary} />
          <line
            x1="0"
            y1="148"
            x2="280"
            y2="148"
            stroke={primary}
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <line
            x1="0"
            y1="162"
            x2="280"
            y2="162"
            stroke={primary}
            strokeOpacity="0.2"
            strokeWidth="1"
          />
          <rect
            x="40"
            y="84"
            width="28"
            height="64"
            fill="none"
            stroke={secondary}
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          <rect
            x="212"
            y="102"
            width="30"
            height="46"
            fill="none"
            stroke={primary}
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "rain":
      return (
        <svg viewBox="0 0 280 180" className={className} aria-hidden="true">
          <rect width="280" height="180" fill={bg} />
          <circle
            cx="206"
            cy="52"
            r="48"
            fill={primary}
            fillOpacity="0.18"
          />
          <circle
            cx="206"
            cy="52"
            r="26"
            fill="none"
            stroke={primary}
            strokeWidth="1.5"
          />
          <g stroke={primary} strokeOpacity="0.58" strokeWidth="1.4">
            <line x1="28" y1="0" x2="10" y2="112" />
            <line x1="62" y1="18" x2="40" y2="156" />
            <line x1="96" y1="0" x2="72" y2="180" />
            <line x1="130" y1="24" x2="108" y2="146" />
            <line x1="166" y1="0" x2="140" y2="180" />
            <line x1="214" y1="12" x2="192" y2="164" />
            <line x1="252" y1="0" x2="230" y2="136" />
          </g>
          <path
            d="M0 150 Q70 132 140 148 T280 142 L280 180 L0 180 Z"
            fill={secondary}
            fillOpacity="0.24"
          />
          <ellipse
            cx="94"
            cy="160"
            rx="34"
            ry="5"
            fill="none"
            stroke={primary}
            strokeOpacity="0.6"
          />
          <ellipse
            cx="94"
            cy="160"
            rx="16"
            ry="2.5"
            fill="none"
            stroke={secondary}
            strokeOpacity="0.8"
          />
        </svg>
      );

    case "waves":
      return (
        <svg viewBox="0 0 280 180" className={className} aria-hidden="true">
          <rect width="280" height="180" fill={bg} />
          <circle cx="140" cy="76" r="46" fill={secondary} fillOpacity="0.82" />
          <rect x="0" y="96" width="280" height="84" fill={bg} fillOpacity="0.85" />
          <g fill="none" strokeWidth="2.4">
            <path
              d="M0 104 Q35 84 70 104 T140 104 T210 104 T280 104"
              stroke={primary}
            />
            <path
              d="M0 124 Q35 104 70 124 T140 124 T210 124 T280 124"
              stroke={secondary}
              strokeOpacity="0.85"
            />
            <path
              d="M0 146 Q35 128 70 146 T140 146 T210 146 T280 146"
              stroke={primary}
              strokeOpacity="0.65"
            />
            <path
              d="M0 166 Q35 152 70 166 T140 166 T210 166 T280 166"
              stroke={secondary}
              strokeOpacity="0.4"
            />
          </g>
        </svg>
      );

    case "tracks":
      return (
        <svg viewBox="0 0 280 180" className={className} aria-hidden="true">
          <rect width="280" height="180" fill={bg} />
          <g stroke={primary} strokeOpacity="0.5" strokeWidth="1.5">
            <line x1="140" y1="30" x2="26" y2="180" />
            <line x1="140" y1="30" x2="254" y2="180" />
            <line x1="140" y1="30" x2="88" y2="180" />
            <line x1="140" y1="30" x2="192" y2="180" />
          </g>
          <g stroke={secondary} strokeOpacity="0.7" strokeWidth="2">
            <line x1="112" y1="68" x2="168" y2="68" />
            <line x1="94" y1="92" x2="186" y2="92" />
            <line x1="72" y1="120" x2="208" y2="120" />
            <line x1="46" y1="152" x2="234" y2="152" />
          </g>
          <circle cx="140" cy="30" r="10" fill={primary} />
          <line
            x1="0"
            y1="30"
            x2="280"
            y2="30"
            stroke={primary}
            strokeOpacity="0.28"
            strokeWidth="1"
          />
        </svg>
      );

    case "ink":
      return (
        <svg viewBox="0 0 280 180" className={className} aria-hidden="true">
          <rect width="280" height="180" fill={bg} />
          <circle cx="88" cy="86" r="52" fill={secondary} fillOpacity="0.34" />
          <circle cx="176" cy="102" r="64" fill={primary} fillOpacity="0.45" />
          <path
            d="M28 140 C80 42, 180 156, 252 46"
            fill="none"
            stroke="#f3ece1"
            strokeOpacity="0.75"
            strokeWidth="2.2"
          />
          <line
            x1="28"
            y1="28"
            x2="252"
            y2="28"
            stroke={primary}
            strokeWidth="1"
            strokeOpacity="0.5"
          />
          <line
            x1="28"
            y1="40"
            x2="180"
            y2="40"
            stroke={secondary}
            strokeWidth="1"
            strokeOpacity="0.7"
          />
          <circle cx="218" cy="48" r="7" fill={secondary} />
          <circle cx="64" cy="138" r="4" fill="#f3ece1" fillOpacity="0.7" />
        </svg>
      );

    case "sun":
    default:
      return (
        <svg viewBox="0 0 280 180" className={className} aria-hidden="true">
          <rect width="280" height="180" fill={bg} />
          <circle cx="140" cy="112" r="64" fill={primary} fillOpacity="0.24" />
          <circle cx="140" cy="112" r="42" fill={primary} fillOpacity="0.88" />
          <path
            d="M0 112 L280 112"
            stroke={bg}
            strokeWidth="4"
          />
          <path
            d="M0 124 L280 124"
            stroke={bg}
            strokeWidth="6"
          />
          <path
            d="M0 140 L280 140"
            stroke={bg}
            strokeWidth="8"
          />
          <rect
            x="0"
            y="148"
            width="280"
            height="32"
            fill={secondary}
            fillOpacity="0.32"
          />
          <line
            x1="56"
            y1="28"
            x2="56"
            y2="148"
            stroke="#f3ece1"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
          <line
            x1="224"
            y1="28"
            x2="224"
            y2="148"
            stroke="#f3ece1"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
        </svg>
      );
  }
}
