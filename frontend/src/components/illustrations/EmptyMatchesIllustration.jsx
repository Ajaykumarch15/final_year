const EmptyMatchesIllustration = ({ className = "" }) => (
  <svg
    viewBox="0 0 220 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="No matches found"
  >
    <circle cx="110" cy="75" r="56" fill="#C8D9E6" opacity="0.35" />

    {/* BACK CARD */}
    <g transform="rotate(-6 102 60)">
      <rect
        x="52"
        y="28"
        width="100"
        height="64"
        rx="10"
        fill="#FFFFFF"
        stroke="#C8D9E6"
      />
    </g>

    {/* FRONT CARD */}
    <rect
      x="68"
      y="46"
      width="100"
      height="64"
      rx="10"
      fill="#FFFFFF"
      stroke="#C8D9E6"
    />
    <rect x="80" y="58" width="44" height="7" rx="3.5" fill="#2F4156" opacity="0.85" />
    <rect x="80" y="72" width="64" height="5" rx="2.5" fill="#C8D9E6" />
    <rect x="80" y="82" width="52" height="5" rx="2.5" fill="#C8D9E6" />
    <rect x="80" y="94" width="32" height="8" rx="4" fill="#22C55E" opacity="0.8" />

    {/* MAGNIFIER */}
    <circle
      cx="166"
      cy="96"
      r="20"
      fill="#F5EFEB"
      stroke="#567C8D"
      strokeWidth="4"
    />
    <path
      d="M180 110L192 122"
      stroke="#567C8D"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M158 96L164 102L175 90"
      stroke="#567C8D"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* SPARKLES */}
    <path
      d="M38 100L40 106L46 108L40 110L38 116L36 110L30 108L36 106L38 100Z"
      fill="#F59E0B"
    />
    <circle cx="190" cy="42" r="4" fill="#567C8D" opacity="0.6" />
    <circle cx="36" cy="44" r="3" fill="#C8D9E6" />
  </svg>
);

export default EmptyMatchesIllustration;
