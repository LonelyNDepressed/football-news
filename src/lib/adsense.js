import { ADSENSE_CLIENT } from '../config.js'

export function loadAdSense() {
  if (!ADSENSE_CLIENT || document.getElementById('adsense-script')) return
  const s = document.createElement('script')
  s.id = 'adsense-script'
  s.async = true
  s.crossOrigin = 'anonymous'
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`
  document.head.appendChild(s)
}
