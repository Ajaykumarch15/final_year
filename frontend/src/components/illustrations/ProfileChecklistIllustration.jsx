const ProfileChecklistIllustration = ({ className = "" }) => (
  <svg
    viewBox="0 0 220 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Profile checklist"
  >
    <circle cx="110" cy="75" r="56" fill="#C8D9E6" opacity="0.35" />

    {/* CLIPBOARD */}
    <rect
      x="68"
      y="28"
      width="84"
      height="100"
      rx="10"
      fill="#FFFFFF"
      stroke="#C8D9E6"
    />
    <rect x="96" y="20" width="28" height="14" rx="6" fill="#2F4156" />

    {/* ROW 1 - DONE */}
    <circle cx="88" cy="56" r="7" fill="#22C55E" opacity="0.18" />
    <path
      d="M84 56L87 59L92 53"
      stroke="#22C55E"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="102" y="53" width="36" height="6" rx="3" fill="#C8D9E6" />

    {/* ROW 2 - DONE */}
    <circle cx="88" cy="82" r="7" fill="#567C8D" opacity="0.18" />
    <path
      d="M84 82L87 85L92 79"
      stroke="#567C8D"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="102" y="79" width="30" height="6" rx="3" fill="#C8D9E6" />

    {/* ROW 3 - PENDING */}
    <circle cx="88" cy="108" r="7" fill="#F59E0B" opacity="0.18" />
    <circle cx="88" cy="108" r="2.5" fill="#F59E0B" />
    <rect x="102" y="105" width="24" height="6" rx="3" fill="#C8D9E6" />

    {/* PROGRESS RING */}
    <circle cx="158" cy="104" r="22" fill="#F5EFEB" />
    <circle
      cx="158"
      cy="104"
      r="14"
      stroke="#C8D9E6"
      strokeWidth="5"
      fill="none"
    />
    <circle
      cx="158"
      cy="104"
      r="14"
      stroke="#22C55E"
      strokeWidth="5"
      fill="none"
      strokeLinecap="round"
      strokeDasharray="62 88"
      transform="rotate(-90 158 104)"
    />

    {/* SPARKLES */}
    <path
      d="M44 44L46 50L52 52L46 54L44 60L42 54L36 52L42 50L44 44Z"
      fill="#F59E0B"
    />
    <circle cx="186" cy="44" r="4" fill="#567C8D" opacity="0.6" />
    <circle cx="46" cy="126" r="3" fill="#C8D9E6" />
  </svg>
);

export default ProfileChecklistIllustration;
