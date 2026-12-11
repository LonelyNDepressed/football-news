# The Final Third — Football, explained

A football blog built to earn money and to feed an Instagram account. It has 20 plain-English explainers on leagues, the World Cup, the Champions League, clubs, players, transfers, and tactics. Every article also turns into a ready-to-post Instagram carousel with one click.

Built with **Vite + React + Tailwind**. At build time every page is turned into its own static HTML file, so Google indexes each article properly and links shared on social apps show a real preview. It deploys free to GitHub Pages.

## What's in it

| Feature | Why it matters for growth / money |
| --- | --- |
| **20 evergreen explainers** across 7 topics | Evergreen content ("how does offside work?") keeps getting Google traffic for years, unlike match reports that are stale in a day. |
| **Static HTML per page** + `sitemap.xml`, `rss.xml`, `robots.txt`, Article structured data, Open Graph images | Search engines and social previews see the full article, title, and description. |
| **Instagram Studio** (`/studio`) | Turns any article into a 5–8 slide 1080×1080 carousel plus a caption with hashtags. Download the PNGs, paste the caption, post. |
| **Ad slots** (homepage, mid-article, sidebar) | Turn on Google AdSense by pasting two IDs into `src/config.js`. |
| **Topic-matched affiliate box** | Kits, boots, books, streaming. Paste your affiliate links into `src/config.js`. |
| **Newsletter / Instagram call to action** | Links to Instagram until you plug in a newsletter provider. |
| **Share buttons**, search, privacy policy, 404 page, mobile layout | The basics a real publication needs. |

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # content + logic tests
npm run lint
npm run build    # production build into dist/ (prerenders every page)
```

## Make it yours: `src/config.js`

Everything you need to change is in one file:

- `SITE.name`, `SITE.instagramHandle`, `SITE.cardFooter`: **check that the Instagram handle is free first**, then put your real handle here. It is printed on every carousel slide.
- `ADSENSE_CLIENT`, `ADSENSE_SLOT`: your AdSense IDs (see below). While empty, ad slots are hidden in production.
- `NEWSLETTER_ACTION`: form URL from Beehiiv, ConvertKit, Mailchimp, Buttondown, etc.
- `AFFILIATE_LINKS`: your tracked links. Any entry left empty is hidden.

Articles live in `src/data/posts.js`. To add one, copy an existing entry and give it a new `slug`. The body uses blank lines for paragraphs, `## ` for subheadings, and `- ` for bullet points. The tests check that every post is valid.

## Deploy

Pushes to `main` build, test, and deploy to GitHub Pages automatically (`.github/workflows/deploy.yml`). The first time, go to **Settings → Pages** and set **Source: GitHub Actions**. The site appears at `https://<user>.github.io/football-news/`.

**Get a custom domain (about $10/year).** AdSense needs a domain you own, and a real domain looks more credible on Instagram. Buy one, add it under **Settings → Pages → Custom domain**, and point the DNS at GitHub Pages. The build picks up the new URL by itself; no code changes are needed.

## Money plan (honest version)

None of this pays on day one. Ad and affiliate income depends on traffic, and traffic takes months to build. The order that tends to work:

1. **Months 0–3: build the Instagram audience.** Post one carousel from the Studio every day or two. Carousels on explainer topics ("offside in 60 seconds", "every World Cup winner") get saved and shared, and saves and shares are what get posts shown to new people. Put the site link in your bio.
2. **Keep publishing on the site.** Aim for 2–3 new explainers a week. Every article is both a Google page and a carousel, so each one pays off twice. Target questions people actually search for ("how does the transfer window work", "what is a false 9").
3. **Apply for AdSense once you have about 30+ articles and a custom domain.** You'll need:
   - `public/ads.txt` containing `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` (use your own publisher ID),
   - the privacy policy (already at `/privacy`; review the wording yourself),
   - a Google-certified consent banner for EU/UK visitors (AdSense offers one under **Privacy & messaging**).
4. **Add affiliate links early.** Amazon Associates (books, boots, gear) and sports retailers' affiliate programs pay per sale and don't need much traffic to start earning. Paste the links into `AFFILIATE_LINKS`.
5. **Brand deals at about 10k+ followers.** Football apps, kit retailers, and fantasy platforms pay Instagram accounts for sponsored posts. Your engagement rate matters more than your follower count.

Rules to stay within: always disclose affiliate links and sponsorships (the site already does; use #ad on Instagram), don't use club or league logos or photos you don't have rights to (that's why the cards are typographic), and fact-check stats before posting.

## Project structure

```
src/
  config.js                 # site name, Instagram handle, AdSense, affiliates, newsletter
  data/posts.js             # all articles
  data/categories.js        # the 7 topics
  pages/                    # Home, Category, Post, Studio, Search, About, Privacy, 404
  components/               # Header, Footer, PostCard, InstagramSlide, AdSlot, AffiliateBox, ...
  lib/instagram.js          # article → carousel slides + caption
  lib/meta.js               # per-page titles, descriptions, structured data, route list
  entry-client.jsx          # browser entry (hydrates the prerendered HTML)
  entry-server.jsx          # used at build time to render each page to HTML
scripts/prerender.js        # writes every page + 404, sitemap, RSS, robots.txt
```

Independent fan publication — not affiliated with FIFA, UEFA, or any league or club.
