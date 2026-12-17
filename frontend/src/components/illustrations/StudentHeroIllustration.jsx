const StudentHeroIllustration = ({ className = "" }) => (
  <svg
    viewBox="0 0 320 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Student learning with a laptop and graduation cap"
  >
    {/* BACKGROUND SHAPES */}
    <circle cx="160" cy="100" r="92" fill="#C8D9E6" opacity="0.45" />
    <circle cx="256" cy="48" r="22" fill="#567C8D" opacity="0.25" />
    <circle cx="54" cy="152" r="16" fill="#F59E0B" opacity="0.25" />

    {/* GRADUATION CAP */}
    <path d="M160 10L214 30L160 50L106 30L160 10Z" fill="#2F4156" />
    <path
      d="M132 42V58C132 66 146 72 160 72C174 72 188 66 188 58V42L160 55L132 42Z"
      fill="#567C8D"
    />
    <path d="M214 30V58" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
    <circle cx="214" cy="64" r="5" fill="#F59E0B" />

    {/* LAPTOP SCREEN */}
    <rect x="86" y="84" width="150" height="90" rx="10" fill="#2F4156" />
    <rect x="94" y="92" width="134" height="68" rx="6" fill="#F5EFEB" />

    {/* SCREEN CONTENT */}
    <rect x="108" y="102" width="64" height="6" rx="3" fill="#C8D9E6" />
    <rect x="108" y="134" width="12" height="18" rx="3" fill="#C8D9E6" />
    <rect x="126" y="126" width="12" height="26" rx="3" fill="#567C8D" />
    <rect x="144" y="116" width="12" height="36" rx="3" fill="#2F4156" />
    <rect x="162" y="130" width="12" height="22" rx="3" fill="#22C55E" />
    <rect x="180" y="110" width="12" height="42" rx="3" fill="#F59E0B" />
    <rect x="198" y="122" width="12" height="30" rx="3" fill="#567C8D" />

    {/* LAPTOP BASE */}
    <path
      d="M70 174H252L262 186C263 189 261 192 258 192H64C61 192 59 189 60 186L70 174Z"
      fill="#2F4156"
    />
    <rect x="140" y="180" width="42" height="5" rx="2.5" fill="#567C8D" />

    {/* FLOATING MATCH CARD */}
    <g>
      <rect
        x="228"
        y="100"
        width="64"
        height="40"
        rx="8"
        fill="#FFFFFF"
        stroke="#C8D9E6"
      />
      <circle cx="244" cy="120" r="8" fill="#22C55E" opacity="0.2" />
      <path
        d="M240 120L243 123L249 117"
        stroke="#22C55E"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="258" y="112" width="26" height="5" rx="2.5" fill="#C8D9E6" />
      <rect x="258" y="122" width="18" height="5" rx="2.5" fill="#C8D9E6" />
    </g>

    {/* SPARKLES */}
    <path
      d="M64 54L67 62L75 65L67 68L64 76L61 68L53 65L61 62L64 54Z"
      fill="#F59E0B"
    />
    <path
      d="M262 158L264 163L269 165L264 167L262 172L260 167L255 165L260 163L262 158Z"
      fill="#567C8D"
    />
    <circle cx="88" cy="40" r="4" fill="#567C8D" opacity="0.6" />
    <circle cx="240" cy="186" r="5" fill="#C8D9E6" />
  </svg>
);

export default StudentHeroIllustration;
