import { useEffect, useState } from 'react'

// False during prerender and the first client render, true right after. Use it
// for anything that depends on the visitor (local time zone, "x min ago") so
// hydration always matches the static HTML.
export function useMounted() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted
}
