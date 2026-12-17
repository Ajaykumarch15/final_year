const EmptyJobsIllustration = ({ className = "" }) => (
  <svg
    viewBox="0 0 220 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="No jobs found"
  >
    <circle cx="110" cy="75" r="56" fill="#C8D9E6" opacity="0.35" />

    {/* FLOATING CHIP - LEFT */}
    <g transform="rotate(-8 54 102)">
      <rect
        x="28"
        y="92"
        width="52"
        height="20"
        rx="10"
        fill="#FFFFFF"
        stroke="#C8D9E6"
      />
      <circle cx="42" cy="102" r="4" fill="#22C55E" />
      <rect x="50" y="99" width="20" height="6" rx="3" fill="#C8D9E6" />
    </g>

    {/* FLOATING CHIP - RIGHT */}
    <g transform="rotate(6 174 52)">
      <rect
        x="150"
        y="42"
        width="48"
        height="20"
        rx="10"
        fill="#FFFFFF"
        stroke="#C8D9E6"
      />
      <circle cx="164" cy="52" r="4" fill="#F59E0B" />
      <rect x="172" y="49" width="18" height="6" rx="3" fill="#C8D9E6" />
    </g>

    {/* BRIEFCASE */}
    <path
      d="M92 58V48C92 44 95 41 99 41H121C125 41 128 44 128 48V58"
      stroke="#2F4156"
      strokeWidth="7"
      fill="none"
    />
    <rect x="64" y="58" width="92" height="58" rx="10" fill="#2F4156" />
    <rect x="64" y="82" width="92" height="6" fill="#567C8D" opacity="0.6" />
    <rect x="99" y="78" width="22" height="16" rx="4" fill="#F59E0B" />

    {/* MAGNIFIER */}
    <circle
      cx="166"
      cy="108"
      r="18"
      fill="#F5EFEB"
      stroke="#567C8D"
      strokeWidth="4"
    />
    <path
      d="M179 121L190 132"
      stroke="#567C8D"
      strokeWidth="5"
      strokeLinecap="round"
    />

    {/* SPARKLES */}
    <path
      d="M40 44L42 50L48 52L42 54L40 60L38 54L32 52L38 50L40 44Z"
      fill="#F59E0B"
    />
    <circle cx="196" cy="96" r="4" fill="#567C8D" opacity="0.6" />
    <circle cx="58" cy="130" r="3" fill="#C8D9E6" />
  </svg>
);

export default EmptyJobsIllustration;
