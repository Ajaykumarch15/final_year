const DsaRoadmapIllustration = ({ className = "" }) => (
  <svg
    viewBox="0 0 220 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Learning roadmap with milestones and a finish flag"
  >
    <circle cx="110" cy="75" r="56" fill="#C8D9E6" opacity="0.35" />

    {/* PATH */}
    <path
      d="M40 118C70 118 62 90 92 90C122 90 112 60 142 60C162 60 168 46 178 42"
      stroke="#567C8D"
      strokeWidth="4"
      strokeLinecap="round"
      strokeDasharray="1 10"
    />

    {/* MILESTONES */}
    <circle cx="40" cy="118" r="12" fill="#22C55E" opacity="0.18" />
    <circle cx="40" cy="118" r="6" fill="#22C55E" />
    <circle cx="92" cy="90" r="12" fill="#567C8D" opacity="0.18" />
    <circle cx="92" cy="90" r="6" fill="#567C8D" />
    <circle cx="142" cy="60" r="12" fill="#F59E0B" opacity="0.18" />
    <circle cx="142" cy="60" r="6" fill="#F59E0B" />

    {/* FINISH FLAG */}
    <path d="M178 42V16" stroke="#2F4156" strokeWidth="4" strokeLinecap="round" />
    <path d="M178 18H202L194 26L202 34H178Z" fill="#2F4156" />

    {/* PROGRESS CARD */}
    <rect
      x="126"
      y="98"
      width="56"
      height="36"
      rx="8"
      fill="#FFFFFF"
      stroke="#C8D9E6"
    />
    <circle cx="140" cy="116" r="6" fill="#22C55E" opacity="0.2" />
    <path
      d="M137 116L139 118L143 114"
      stroke="#22C55E"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="150" y="110" width="24" height="4" rx="2" fill="#C8D9E6" />
    <rect x="150" y="118" width="16" height="4" rx="2" fill="#C8D9E6" />

    {/* SPARKLES */}
    <path
      d="M64 40L66 46L72 48L66 50L64 56L62 50L56 48L62 46L64 40Z"
      fill="#F59E0B"
    />
    <circle cx="188" cy="120" r="4" fill="#567C8D" opacity="0.6" />
    <circle cx="34" cy="60" r="3" fill="#C8D9E6" />
  </svg>
);

export default DsaRoadmapIllustration;
