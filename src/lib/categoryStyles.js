// Tailwind's JIT scanner needs literal class strings, so each color used by a
// category is spelled out in full here rather than built with template
// literals (`bg-${color}-100` would not be picked up at build time).
export const CATEGORY_STYLES = {
  amber: {
    badge: 'bg-amber-100 text-amber-800',
    grad: 'from-amber-500 to-amber-700',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-400',
  },
  emerald: {
    badge: 'bg-emerald-100 text-emerald-800',
    grad: 'from-emerald-500 to-emerald-700',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-400',
  },
  indigo: {
    badge: 'bg-indigo-100 text-indigo-800',
    grad: 'from-indigo-500 to-indigo-700',
    accentText: 'text-indigo-400',
    accentBg: 'bg-indigo-400',
  },
  rose: {
    badge: 'bg-rose-100 text-rose-800',
    grad: 'from-rose-500 to-rose-700',
    accentText: 'text-rose-400',
    accentBg: 'bg-rose-400',
  },
  sky: {
    badge: 'bg-sky-100 text-sky-800',
    grad: 'from-sky-500 to-sky-700',
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-400',
  },
  orange: {
    badge: 'bg-orange-100 text-orange-800',
    grad: 'from-orange-500 to-orange-700',
    accentText: 'text-orange-400',
    accentBg: 'bg-orange-400',
  },
  violet: {
    badge: 'bg-violet-100 text-violet-800',
    grad: 'from-violet-500 to-violet-700',
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-400',
  },
}

export function styleFor(color) {
  return CATEGORY_STYLES[color] || CATEGORY_STYLES.emerald
}
