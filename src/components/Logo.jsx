export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#158555" />
      <rect x="5" y="7" width="22" height="18" rx="1.5" fill="none" stroke="#fff" strokeWidth="1.6" />
      <rect x="19.7" y="7.8" width="6.5" height="16.4" fill="#45c285" />
      <line x1="19.7" y1="7" x2="19.7" y2="25" stroke="#fff" strokeWidth="1.6" />
      <circle cx="23" cy="16" r="2.3" fill="#fff" />
    </svg>
  )
}
