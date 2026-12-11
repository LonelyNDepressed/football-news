import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-7xl text-pitch-600">404</p>
      <h1 className="mt-4 font-display text-2xl text-ink-900">Offside! That page doesn&apos;t exist.</h1>
      <p className="mt-2 text-ink-500">The link may be broken, or the page may have moved.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-full bg-pitch-600 px-5 py-2.5 font-semibold text-white hover:bg-pitch-700"
      >
        Back to the homepage
      </Link>
    </div>
  )
}
