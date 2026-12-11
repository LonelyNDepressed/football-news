import { forwardRef } from 'react'
import { getCategory } from '../data/categories.js'
import { styleFor } from '../lib/categoryStyles.js'
import { SITE } from '../config.js'
import { LogoMark } from './Logo.jsx'
import PitchLines from './PitchLines.jsx'

// Every size is in container-width units (cqw), so the slide looks identical at
// any preview size and exports to a crisp 1080×1080 PNG.
const InstagramSlide = forwardRef(function InstagramSlide({ slide, category }, ref) {
  const s = styleFor(getCategory(category).color)

  return (
    <div className="w-full [container-type:inline-size]">
      <div
        ref={ref}
        className="relative flex aspect-square w-full flex-col overflow-hidden bg-pitch-950 p-[7cqw] font-sans text-white"
      >
        <PitchLines className="absolute inset-0 h-full w-full text-white/[0.06]" />
        <div className={`absolute left-0 top-0 h-[1.6cqw] w-full ${s.accentBg}`} />

        <div className="relative flex items-center gap-[2cqw]">
          <LogoMark className="h-[7cqw] w-[7cqw]" />
          <span className="font-display text-[3.6cqw] tracking-tight">{SITE.name}</span>
          <span className="ml-auto text-[3cqw] font-semibold text-white/50">
            {slide.index}/{slide.total}
          </span>
        </div>

        <div className="relative flex flex-1 flex-col justify-center">
          <SlideBody slide={slide} s={s} />
        </div>

        <div className="relative flex items-center justify-between text-[3cqw] font-semibold text-white/60">
          <span>{SITE.cardFooter}</span>
          {slide.type !== 'cta' && <span className={s.accentText}>Swipe →</span>}
        </div>
      </div>
    </div>
  )
})

// Long stats ("2x/season") must still fit on one line inside the slide.
function statSize(stat) {
  if (stat.length <= 4) return 'text-[22cqw]'
  if (stat.length <= 6) return 'text-[16cqw]'
  return 'text-[11.5cqw]'
}

function SlideBody({ slide, s }) {
  const kicker = (
    <span className={`text-[3.4cqw] font-extrabold uppercase tracking-[0.2em] ${s.accentText}`}>{slide.kicker}</span>
  )

  if (slide.type === 'cover') {
    return (
      <>
        {kicker}
        <h2 className="mt-[3cqw] font-display text-[8.2cqw] leading-[1.05]">{slide.title}</h2>
      </>
    )
  }

  if (slide.type === 'stat') {
    return (
      <>
        {kicker}
        <span className={`mt-[2cqw] font-display leading-none ${statSize(slide.stat)} ${s.accentText}`}>{slide.stat}</span>
        <p className="mt-[3cqw] text-[5.6cqw] font-semibold leading-snug text-white/90">{slide.label}</p>
      </>
    )
  }

  if (slide.type === 'point') {
    return (
      <>
        <span className={`font-display text-[13cqw] leading-none ${s.accentText} opacity-80`}>
          {String(slide.index - 2).padStart(2, '0')}
        </span>
        <h3 className="mt-[2.5cqw] font-display text-[6.6cqw] leading-[1.1]">{slide.heading}</h3>
        {slide.text && <p className="mt-[3cqw] text-[4.3cqw] leading-snug text-white/80">{slide.text}</p>}
      </>
    )
  }

  return (
    <>
      {kicker}
      <h3 className="mt-[3cqw] font-display text-[8.5cqw] leading-[1.05]">Want the full breakdown?</h3>
      <p className="mt-[3cqw] text-[4.6cqw] leading-snug text-white/80">
        Read the complete story — link in bio.
      </p>
      <div className={`mt-[5cqw] self-start rounded-full px-[5cqw] py-[2.2cqw] text-[4.4cqw] font-bold text-pitch-950 ${s.accentBg}`}>
        Follow @{SITE.instagramHandle}
      </div>
      <p className="mt-[3cqw] text-[3.6cqw] text-white/60">Save this post · Share it with a mate who needs it</p>
    </>
  )
}

export default InstagramSlide
