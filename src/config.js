// Everything you need to change to make the site yours lives in this file.
// Leave a value empty ('') and the related feature hides itself.

export const SITE = {
  name: 'The Final Third',
  tagline: 'Football, explained.',
  instagramHandle: 'thefinalthird',
  // Shown on every Instagram card so screenshots always point back to you.
  cardFooter: '@thefinalthird',
  // Byline shown on every article. Use a real name if you can — readers and Google trust named authors more.
  author: 'The Final Third Team',
  // Time zone used for kick-off times on Instagram posts.
  postTimeZone: 'Europe/London',
  postTimeZoneLabel: 'UK time',
}

// Google AdSense publisher ID, e.g. 'ca-pub-1234567890123456', and the ID of a
// responsive display ad unit you create in the AdSense dashboard.
// Empty = ad slots render as labelled placeholders (dev) or nothing (production).
export const ADSENSE_CLIENT = ''
export const ADSENSE_SLOT = ''

// Newsletter signup form action URL (Beehiiv, ConvertKit, Mailchimp, Buttondown...).
// Empty = the signup box links to Instagram instead.
export const NEWSLETTER_ACTION = ''

// Affiliate links. Replace each `url` with your own tracked link.
// Any entry with an empty url is hidden.
export const AFFILIATE_LINKS = [
  {
    id: 'kits',
    title: 'Official club & national team kits',
    blurb: 'Home, away, and retro shirts.',
    url: '',
    categories: ['clubs', 'world-cup', 'leagues', 'champions-league'],
  },
  {
    id: 'boots',
    title: 'Football boots',
    blurb: 'The boots the pros wear.',
    url: '',
    categories: ['players'],
  },
  {
    id: 'books',
    title: 'Best football books',
    blurb: 'Tactics, history, and biographies.',
    url: '',
    categories: ['tactics', 'players', 'world-cup', 'transfers'],
  },
  {
    id: 'streaming',
    title: 'Where to watch live football',
    blurb: 'Compare streaming services.',
    url: '',
    categories: ['leagues', 'champions-league', 'transfers'],
  },
]
