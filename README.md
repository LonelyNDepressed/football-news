# The Final Third — Football, explained

A football site built to earn money and to feed an Instagram account, running around the clock:

- **Live scores, fixtures, league tables, top scorers, and a news wire.** They refresh automatically every 15 minutes, all day, every day.
- **20 plain-English explainers** on leagues, the World Cup, the Champions League, clubs, players, transfers, and tactics. Facts were checked in December 2026.
- **Ready-to-post Instagram content every day.** The Studio builds results, fixtures, table, and top-scorer carousels from the live data, plus a carousel for every article.

Built with **Vite + React + Tailwind**. At build time every page is turned into its own static HTML file, so Google indexes each article properly and links shared on social apps show a real preview. It deploys free to GitHub Pages.

## What's in it

| Feature | Why it matters for growth / money |
| --- | --- |
| **20 evergreen explainers** across 7 topics | Evergreen content ("how does offside work?") keeps getting Google traffic for years, unlike match reports that are stale in a day. |
| **Static HTML per page** + `sitemap.xml`, `rss.xml`, `robots.txt`, Article structured data, Open Graph images | Search engines and social previews see the full article, title, and description. |
| **Live scores** (`/scores`), **tables** (`/tables`, one page per league), **news** (`/news`) | Gives people a reason to come back every day, and covers the most-searched football pages ("Premier League table"). |
| **Instagram Studio** (`/studio`) | **Daily posts:** results, fixtures, league tables, and top scorers built from live data. **Article carousels:** 5–8 slides for every explainer. All slides are 1080×1080 PNGs with a caption and hashtags. |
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

## Turn on live data (5 minutes, free)

Until you do this, the score and table pages show "on their way" messages. The news wire works without a key.

1. Register at **football-data.org** (free). They email you an API key.
2. In GitHub, open the repo → **Settings → Secrets and variables → Actions → New repository secret**.
   Name: `FOOTBALL_DATA_TOKEN`. Value: your key.
3. Go to **Actions → Build & Deploy → Run workflow**. From then on it runs by itself every 15 minutes.

After each run, the workflow's summary page shows what was fetched (matches, tables, scorers, headlines) and flags anything that failed. If a source fails, the site keeps showing the last good data instead of going blank.

**What the free tier covers:** 12 competitions (Premier League, Championship, La Liga, Serie A, Bundesliga, Ligue 1, Eredivisie, Primeira Liga, Brasileirão, Champions League, World Cup, Euros), at 10 requests per minute. Scores on the free tier can lag behind real time, and the site refreshes every 15 minutes, so this is "latest scores", not a second-by-second live ticker. **Read football-data.org's terms when you sign up and confirm they allow use on an ad-supported site.** If they don't, or you want real-time scores, their paid plans or API-Football are the upgrade path. Only `scripts/fetch-data.js` would need to change.

**News headlines** come from the BBC Sport, Guardian, Sky Sports, and ESPN RSS feeds (`src/data/newsSources.js`). The site shows only the headline, source, and time, and links out to the publisher, like Google News does. Each publisher sets its own feed terms. If one asks you to stop, remove it from that file.

**Previewing locally:** `npm run data:sample` writes fictional sample data, clearly marked with a yellow "Sample data" banner, so you can see the live pages without a key. `FOOTBALL_DATA_TOKEN=yourkey npm run data` fetches the real thing.

## Team hubs (`/teams`)

Every club and national team in the tracked competitions gets its own hub at `/teams/<team>/`, about 260–280 teams once real data is flowing:

- **News, sorted into Transfers, Manager, Injuries, Matches and Other.** Headlines come from a Google News search for each team plus any main-feed headlines that mention it. They only show the headline, publisher and time, and link out.
- **Fixtures and results** for the whole season, **league position** (with the team highlighted), **form**, **next match**, **manager**, and **squad** grouped by position.
- **Club colours** theme each hub, parsed from football-data.org's club colours.
- **Follow a team:** it gets pinned in the header and on the homepage. It's stored in the visitor's own browser, with no account needed.

Team lists, managers, squads and full-season fixtures refresh once a day. Team news rotates through 40 teams per 15-minute run (`TEAM_NEWS_PER_RUN`), so every team's news is refreshed every couple of hours, and headlines that mention a team in the main feeds are added on every run. To cover more teams, add competitions to `src/data/competitions.js`. Some leagues need a paid football-data.org plan.

Google News search feeds are free, but check Google's terms for use on a commercial site. If you need to, swap `TEAM_NEWS_URL` in `scripts/fetch-data.js` for another news API that can search by team.

## Daily Instagram routine (about 10 minutes)

Open `/studio` on the live site:

| When | Post |
| --- | --- |
| Morning | **Upcoming fixtures** (kick-offs in UK time, set in `src/config.js`) |
| Evening / after matches | **Latest results** |
| After each matchday | **League table** for the league your audience cares about most |
| Midweek | **Top scorers**, or an **article carousel** |

Download all slides, copy the caption, post as one carousel. Check any surprising score against an official source before posting.

## Make it yours: `src/config.js`

Everything you need to change is in one file:

- `SITE.name`, `SITE.instagramHandle`, `SITE.cardFooter`: **check that the Instagram handle is free first**, then put your real handle here. It is printed on every carousel slide.
- `SITE.author`: the byline on every article. A real name builds more trust with readers and Google.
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
  data/carouselCopy.js      # hand-written Instagram slide copy for each article
  data/categories.js        # the 7 topics
  data/competitions.js      # leagues tracked by the live data feed
  data/newsSources.js       # RSS feeds for the news wire
  data/live.js              # loads the live-data snapshot (src/data/live.generated.json)
  lib/dataPosts.js          # live data → daily Instagram carousels + captions
  pages/                    # Home, Scores, Tables, News, Teams, Team hub, Category, Post, Studio, Search, About, Privacy, 404
  components/               # Header, Footer, PostCard, InstagramSlide, AdSlot, AffiliateBox, ...
  lib/instagram.js          # article → carousel slides + caption
  lib/meta.js               # per-page titles, descriptions, structured data, route list
  entry-client.jsx          # browser entry (hydrates the prerendered HTML)
  entry-server.jsx          # used at build time to render each page to HTML
scripts/fetch-data.js       # pulls scores/tables/scorers/news into the snapshot (runs every 15 min in CI)
scripts/lib/teams.js        # team list, club colours, news search terms, headline tagging + classification
scripts/prerender.js        # writes every page + 404, sitemap, RSS, robots.txt, data/live.json
```

Independent fan publication — not affiliated with FIFA, UEFA, or any league or club.
