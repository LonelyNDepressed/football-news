import { forwardRef } from 'react'
import { styleFor } from '../lib/categoryStyles.js'
import { SITE } from '../config.js'
import { LogoMark } from './Logo.jsx'
import PitchLines from './PitchLines.jsx'

// Every size is in container-width units (cqw), so the slide looks identical at
// any preview size and exports to a crisp 1080×1080 PNG.
const InstagramSlide = forwardRef(function InstagramSlide({ slide, accent }, ref) {
  const s = styleFor(accent)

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

        <div className="relative flex min-h-0 flex-1 flex-col justify-center">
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

function Kicker({ s, children }) {
  return <span className={`text-[3.4cqw] font-extrabold uppercase tracking-[0.2em] ${s.accentText}`}>{children}</span>
}

function ListHeader({ slide, s }) {
  return (
    <div className="mb-[2.5cqw]">
      <h3 className="truncate font-display text-[5.6cqw] leading-tight">{slide.title}</h3>
      <p className={`mt-[0.6cqw] truncate text-[3.1cqw] font-semibold ${s.accentText}`}>{slide.subtitle}</p>
    </div>
  )
}

function SlideBody({ slide, s }) {
  if (slide.type === 'cover') {
    return (
      <>
        <Kicker s={s}>{slide.kicker}</Kicker>
        <h2 className="mt-[3cqw] font-display text-[8.2cqw] leading-[1.05]">{slide.title}</h2>
        {slide.subtitle && <p className="mt-[3cqw] text-[4.4cqw] font-semibold text-white/70">{slide.subtitle}</p>}
      </>
    )
  }

  if (slide.type === 'stat') {
    return (
      <>
        <Kicker s={s}>{slide.kicker}</Kicker>
        <span className={`mt-[2cqw] font-display leading-none ${statSize(slide.stat)} ${s.accentText}`}>{slide.stat}</span>
        <p className="mt-[3cqw] text-[5.6cqw] font-semibold leading-snug text-white/90">{slide.label}</p>
      </>
    )
  }

  if (slide.type === 'point') {
    return (
      <>
        <span className={`font-display text-[13cqw] leading-none ${s.accentText} opacity-80`}>
          {String(slide.number).padStart(2, '0')}
        </span>
        <h3 className="mt-[2.5cqw] font-display text-[6.6cqw] leading-[1.1]">{slide.heading}</h3>
        {slide.text && <p className="mt-[3cqw] text-[4.3cqw] leading-snug text-white/80">{slide.text}</p>}
      </>
    )
  }

  if (slide.type === 'matches') {
    return (
      <>
        <ListHeader slide={slide} s={s} />
        <ul className="divide-y divide-white/10 rounded-[2cqw] bg-white/[0.04]">
          {slide.matches.map((m, i) => (
            <li key={i} className="grid grid-cols-[1fr_auto_1fr] items-center gap-[2cqw] px-[2.5cqw] py-[1.7cqw] text-[3.7cqw]">
              <span className={`truncate text-right ${m.winner === 'HOME_TEAM' ? 'font-bold' : 'text-white/85'}`}>{m.home}</span>
              <span className={`min-w-[13cqw] rounded-[1cqw] px-[1.5cqw] py-[0.6cqw] text-center font-display text-[3.7cqw] tabular-nums text-pitch-950 ${s.accentBg}`}>
                {m.center}
              </span>
              <span className={`truncate ${m.winner === 'AWAY_TEAM' ? 'font-bold' : 'text-white/85'}`}>{m.away}</span>
            </li>
          ))}
        </ul>
      </>
    )
  }

  if (slide.type === 'rows') {
    return (
      <>
        <ListHeader slide={slide} s={s} />
        <table className="w-full table-fixed text-[3.3cqw] leading-none">
          <thead className="text-white/50">
            <tr>
              <th className="w-[7cqw] pb-[1cqw] text-left font-semibold">#</th>
              <th className="pb-[1cqw] text-left font-semibold" />
              {slide.columns.map((c) => (
                <th key={c} className="w-[12cqw] pb-[1cqw] text-right font-semibold">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slide.rows.map((r) => (
              <tr key={`${r.rank}-${r.name}`} className="h-[5.2cqw] border-t border-white/10">
                <td className="py-0 font-semibold text-white/60 tabular-nums">{r.rank}</td>
                <td className="truncate py-0 font-semibold">
                  {r.name}
                  {r.sub && <span className="ml-[1.5cqw] font-normal text-white/50">{r.sub}</span>}
                </td>
                {r.values.map((v, i) => (
                  <td
                    key={i}
                    className={`py-0 text-right tabular-nums ${i === r.values.length - 1 ? `font-display ${s.accentText}` : 'text-white/80'}`}
                  >
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </>
    )
  }

  return (
    <>
      <Kicker s={s}>{slide.kicker}</Kicker>
      <h3 className="mt-[3cqw] font-display text-[8.5cqw] leading-[1.05]">{slide.heading || 'Want the full breakdown?'}</h3>
      <p className="mt-[3cqw] text-[4.6cqw] leading-snug text-white/80">
        {slide.text || 'Read the complete story — link in bio.'}
      </p>
      <div className={`mt-[5cqw] self-start rounded-full px-[5cqw] py-[2.2cqw] text-[4.4cqw] font-bold text-pitch-950 ${s.accentBg}`}>
        Follow @{SITE.instagramHandle}
      </div>
      <p className="mt-[3cqw] text-[3.6cqw] text-white/60">Save this post · Share it with a mate who needs it</p>
    </>
  )
}

export default InstagramSlide
