export function BrandLogo({ className = "h-7 w-7" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-label="Actionote logo"
    >
      {/* Left & Apex Pillar of 'A' (Deep Navy) */}
      <path
        d="M17.2 6.5C18.2 4.5 21 4.5 22 6.5L33.5 30.5C34.2 32 33.1 33.7 31.4 33.7H26.8C25.8 33.7 24.9 33.1 24.5 32.2L19.6 21.4L14.7 32.2C14.3 33.1 13.4 33.7 12.4 33.7H7.8C6.1 33.7 5 32 5.7 30.5L17.2 6.5Z"
        fill="#101c32"
      />
      {/* Integrated Action Checkmark (Royal Blue) */}
      <path
        d="M13.5 22.8L18.4 27.6L34.2 11.4"
        stroke="#2563eb"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Highlight Dot */}
      <circle cx="34.2" cy="11.4" r="2.2" fill="#60a5fa" />
    </svg>
  );
}