const CodingPracticeIllustration = ({ className = "" }) => (
  <svg
    viewBox="0 0 220 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Code editor with a performance chart"
  >
    <circle cx="110" cy="75" r="56" fill="#C8D9E6" opacity="0.35" />

    {/* CODE WINDOW */}
    <rect
      x="46"
      y="34"
      width="112"
      height="74"
      rx="10"
      fill="#FFFFFF"
      stroke="#C8D9E6"
    />
    <circle cx="58" cy="46" r="3" fill="#F59E0B" />
    <circle cx="68" cy="46" r="3" fill="#22C55E" />
    <circle cx="78" cy="46" r="3" fill="#567C8D" />

    {/* CODE LINES */}
    <rect x="58" y="60" width="40" height="6" rx="3" fill="#C8D9E6" />
    <rect x="58" y="72" width="54" height="6" rx="3" fill="#567C8D" />
    <rect x="58" y="84" width="32" height="6" rx="3" fill="#C8D9E6" />
    <rect x="58" y="96" width="46" height="6" rx="3" fill="#2F4156" opacity="0.85" />

    {/* CODE BRACKETS */}
    <path
      d="M132 62L124 70L132 78"
      stroke="#F59E0B"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M142 62L150 70L142 78"
      stroke="#F59E0B"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* PERFORMANCE CARD */}
    <rect
      x="120"
      y="88"
      width="62"
      height="44"
      rx="8"
      fill="#FFFFFF"
      stroke="#C8D9E6"
    />
    <rect x="130" y="114" width="8" height="10" rx="2" fill="#C8D9E6" />
    <rect x="142" y="106" width="8" height="18" rx="2" fill="#567C8D" />
    <rect x="154" y="98" width="8" height="26" rx="2" fill="#2F4156" />
    <rect x="166" y="110" width="8" height="14" rx="2" fill="#22C55E" />

    {/* CHECK BADGE */}
    <circle cx="160" cy="34" r="12" fill="#22C55E" opacity="0.18" />
    <path
      d="M154 34L158 38L166 30"
      stroke="#22C55E"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* SPARKLES */}
    <path
      d="M40 118L42 124L48 126L42 128L40 134L38 128L32 126L38 124L40 118Z"
      fill="#F59E0B"
    />
    <circle cx="188" cy="60" r="4" fill="#567C8D" opacity="0.6" />
    <circle cx="36" cy="44" r="3" fill="#C8D9E6" />
  </svg>
);

export default CodingPracticeIllustration;
