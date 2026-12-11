// Decorative half-pitch markings (penalty box, arc, centre circle) used behind stat panels.
export default function PitchLines({ className }) {
  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="10" y="10" width="380" height="230" />
      <rect x="290" y="55" width="100" height="140" />
      <rect x="350" y="95" width="40" height="60" />
      <path d="M290 95 A 40 40 0 0 0 290 155" />
      <circle cx="320" cy="125" r="2.5" fill="currentColor" />
      <circle cx="10" cy="125" r="60" />
      <circle cx="10" cy="125" r="2.5" fill="currentColor" />
    </svg>
  )
}
