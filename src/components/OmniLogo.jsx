/* OmniLogo — brand-level SVG mark, reusable across the app */
export function OmniMark({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="omni-g" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      {/* Rounded square background */}
      <rect width="28" height="28" rx="8" fill="url(#omni-g)" />
      {/* Hexagon ring — Omni O + blockchain hex */}
      <path
        d="M14 6.5L20 10.25V17.75L14 21.5L8 17.75V10.25L14 6.5Z"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="1"
        fill="none"
      />
      {/* Inner ring — the "O" of Omni */}
      <circle cx="14" cy="14" r="5" stroke="white" strokeWidth="2.2" fill="none" />
      {/* Center dot — the focal point */}
      <circle cx="14" cy="14" r="1.4" fill="white" />
    </svg>
  )
}

export function OmniMarkSm({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="omni-g-sm" x1="0" y1="0" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="20" height="20" rx="6" fill="url(#omni-g-sm)" />
      <circle cx="10" cy="10" r="3.8" stroke="white" strokeWidth="1.8" fill="none" />
      <circle cx="10" cy="10" r="1" fill="white" />
    </svg>
  )
}
