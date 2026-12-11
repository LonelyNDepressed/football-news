import { SITE } from '../config.js'

// Template policy covering ads, affiliate links, and analytics. Review it (and
// have it checked if you operate commercially) before applying for AdSense.
export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10">
      <h1 className="font-display text-4xl text-ink-900">Privacy policy</h1>
      <div className="prose-article mt-6">
        <p>
          This policy explains what information {SITE.name} and its partners collect when you visit this website.
        </p>
        <h2>What we collect</h2>
        <p>
          We do not ask you to create an account, and we do not sell personal information. If you subscribe to our
          newsletter, your email address is stored by our newsletter provider and used only to send you the newsletter;
          every email includes an unsubscribe link.
        </p>
        <h2>Advertising and cookies</h2>
        <p>
          This site may show ads served by Google AdSense. Google and its partners use cookies to serve ads based on your
          previous visits to this and other websites. You can opt out of personalised advertising at Google&apos;s Ads
          Settings page, or learn more at Google&apos;s &ldquo;How Google uses information from sites or apps that use
          our services&rdquo; page. Where required by law, we ask for your consent before personalised ads are shown.
        </p>
        <h2>Affiliate links</h2>
        <p>
          Some links are affiliate links. If you buy something through them, we may earn a commission at no extra cost
          to you. The retailer may use cookies to attribute the sale.
        </p>
        <h2>Third-party services</h2>
        <p>
          Fonts are loaded from Google Fonts, and share buttons open the relevant social network in a new window. Those
          services have their own privacy policies.
        </p>
        <h2>Contact</h2>
        <p>
          Questions about this policy? Message us on Instagram at @{SITE.instagramHandle}.
        </p>
      </div>
    </div>
  )
}
