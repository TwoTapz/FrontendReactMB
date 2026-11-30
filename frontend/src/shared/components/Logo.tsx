export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-teal-700" />
        <path d="M16 6.5a6.5 6.5 0 0 0-6.5 6.5c0 4.6 6.5 12 6.5 12s6.5-7.4 6.5-12A6.5 6.5 0 0 0 16 6.5Z" fill="#fff" />
        <circle cx="16" cy="13" r="2.5" className="fill-teal-700" />
      </svg>
      <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">Pinpoint</span>
    </div>
  )
}
