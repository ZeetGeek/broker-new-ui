# Ogently growth strategy: SEO, social and onboarding (2027)

Written 2027-01-01. Owner: founders. Status: proposal, not yet approved.

**This file is the why. The step-by-step task list is
[`ROADMAP.md`](ROADMAP.md).** Work from the roadmap; come here for the
reasoning, research, rules and sources behind each task.

This is the plan for getting brokers to find Ogently, try it, and stay. It covers
search (Google, Play Store, AI answers), social media, hand onboarding,
partnerships, and the small product changes that make growth compound. It ends
with a plain list of what we can do, what we cannot do, and the decisions only
the founders can make.

Rules this plan obeys: `AGENTS.md` (Phase 1 brokers only, no fabricated claims,
pricing only from `config/pricing.ts`, deferred scope stays deferred) and
`docs/SEO.md` (indexing policy). Where the plan needs code, it says which rule
applies.

Sources are listed at the end. Numbers marked **(est.)** come from third-party
tools and are estimates. Numbers marked **(target)** are goals we set, not
forecasts and never public claims.

---

## 1. The honest starting point

Measured on 2027-01-01 against the live site and this repo:

| Fact                                                             | Evidence                                                                                                                     | What it means                                                                             |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ogently.com is live and open to search                           | 200, `index, follow`, canonical, sitemap in robots.txt; www redirects to apex; staging is noindex                            | Technical base is sound                                                                   |
| **The title and description make an untrue claim**               | Live title "Free Real Estate CRM for Agents and Brokers"; description "with a free plan". Pricing is 60 days free, then paid | Breaks hard constraint 12. Fix on day 1                                                   |
| **The FAQ promises every country, but scheduling assumes India** | FAQ "Can I use it in my country? Yes." Visits, tasks and dashboard use `Asia/Kolkata` (`docs/PHASES.md`, known gaps)         | A broker in Dubai or Lagos sees visit times in IST. Do not market outside IST until fixed |
| Only 3 pages can rank                                            | `lib/seo/public-pages.ts`: `/`, `/terms`, `/privacy`                                                                         | One page cannot win hundreds of searches                                                  |
| Search engines do not show us yet                                | `site:ogently.com` and "Ogently real estate CRM" return no ogently.com pages (US search index)                               | Zero brand authority. Expected for a new domain                                           |
| Google verification not visible                                  | Bing `msvalidate.01` meta is present; no Google meta (may be DNS, not checked)                                               | Confirm Search Console access                                                             |
| Analytics exists, attribution does not                           | GTM container `GTM-M2HV9T8L` loads; no UTM or signup-source capture in auth code                                             | We cannot tell which channel brings brokers                                               |
| No brand social profiles                                         | Footer has share buttons only                                                                                                | Nothing to follow, nothing for AI engines to connect                                      |
| Shared listing links carry no Ogently mark                       | `features/properties/public-property/public-property-page.tsx` has no brand or signup link                                   | Our best distribution surface is unused                                                   |
| Installable web app already works                                | `app/manifest.ts`, `public/sw.js`, push in `lib/push/`                                                                       | A Play Store listing is a few days of work, not a rebuild                                 |
| Billing is not built                                             | `config/pricing.ts` comment; `AGENTS.md`                                                                                     | Day 60 of the first real signup is a hard business deadline (section 11)                  |

Landing page quality is good. At 360 px it loads fast, reads clearly, and shows
the product. The previous Lighthouse run scored 99 mobile performance. The
problem is not the page. It is that nobody can find it, and nothing carries
Ogently from one broker to the next.

---

## 2. Where we can win, and where we cannot

"Top of the internet" needs a definition we can measure. Here it is.

**We will not rank for "real estate CRM" or "best CRM for real estate agents"
in 2027.** Those results belong to Salesforce, Zoho, HubSpot, TechRadar,
Zapier, HousingWire, Capterra and G2. The US keyword alone is rated difficulty
80 with a $39.51 CPC (est., SEO Juice). A new domain needs years of links to
compete there. Chasing it now wastes the year.

**We can own the searches and feeds where brokers outside the US actually look:**

1. **India broker intent:** "property dealer CRM", "broker app", "real estate
   CRM India", "property dealer app", Hindi and Hinglish queries. Today these
   are served by vendor blogs (telecrm, Sell.Do) and listicles (ProptechBuzz,
   SoftwareSuggest). Medium difficulty.
2. **Problem and tool searches:** brokerage calculators, WhatsApp follow-up
   messages, site visit checklists, "how to manage property leads". Follow Up
   Boss has no calculators, no glossary, no free tools (their own sitemap).
3. **Google Play:** the broker-specific CRM apps we found in India show about
   10K+ installs (Sell.Do, Leadrat, Buildesk, Easy Property Dealer). In a Play
   India search on 2027-01-01 we found no broker-first mobile CRM with 100K+.
   (Privyr has 100K+ but serves every industry.) The shelf looks open.
4. **AI answers:** ChatGPT, Perplexity and Google AI Overviews cite review sites,
   comparison pages and listicles most. Those are cheap to get into.
5. **Broker feeds:** Instagram Reels, YouTube (Hindi), WhatsApp. Brokers discover
   tools from people they trust, not from search.

**Definition of "first":** by December 2027, a broker in India who searches any
of our 40 target queries, asks an AI assistant for a broker CRM, or searches
"property dealer CRM" on Play sees Ogently on the first screen. That is
measurable (section 9), and it is reachable.

---

## 3. Who we are going after

### Beachhead: independent brokers in India

Why India first, while the product stays global:

- The founders are there and onboard brokers by hand from personal contacts.
- Founding price ₹499 a month, standard ₹799. Below the published or
  aggregator prices of the paid Indian rivals we checked (table in section 4);
  Privyr, Zoho and Bitrix24 have free tiers. Internal judgement only: do not
  publish a "cheapest" claim until the comparison pages verify it.
- The product already speaks the language: lakh and crore, BHK, RERA number,
  carpet vs built-up area.
- Scheduling is fixed to IST today. India is the one market where that is right.

Global English SEO runs from day one (calculators, templates, comparison pages
work anywhere), but **paid or outbound effort outside India waits for the
timezone fix**.

### The broker we build for

One person, or a small family business. Works rentals and resale in a few
localities. Runs the business from WhatsApp, a notebook, the phone gallery, and
memory. Cheap Android phone, often outdoors. Not technical. Fears three things:
a client going direct to the owner, a forgotten follow-up, and not knowing what
they will earn this month.

Not our buyer in 2027: US teams on Zillow leads, developers with sales floors,
large agencies needing team management (team UI is deferred).

### Positioning

**Category line:** The CRM for independent property brokers. Built for your phone.

**Against the status quo (WhatsApp + notebook):** "WhatsApp and a notebook got
you here. Ogently keeps it all together." (already on the landing page; keep it)

**Against Follow Up Boss and US CRMs:** they are built for US teams with lead
budgets, priced from $69 per user, and call or text only US and Canadian numbers.
Ogently is one flat plan, in your currency, made for one broker and a phone.

**Against Indian sales CRMs (Sell.Do, LeadSquared, Kylas):** they are built for
developers and telecalling floors, with 5-user minimums and quote-only pricing.
Ogently is for the broker who is the whole business.

**Against Privyr (closest rival, 100K+ installs, 4.4 stars):** Privyr is a lead
inbox for any industry. Ogently is built around the property: listings, owners,
site visits, commission. Verify Privyr's current features before publishing any
comparison.

### Proof we can honestly use

| Claim                                                                         | Backed by                                                       |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 60 days free, no card                                                         | `config/pricing.ts`                                             |
| One plan, everything in it, ₹799 / US$19 a month, founding ₹499 / US$9        | `config/pricing.ts`                                             |
| A shared listing hides the exact address, owner's lowest price and commission | FAQ, `docs/SEO.md` (public view redacts contact and CRM fields) |
| Works on low-cost Android phones, add to home screen                          | Built and tested at 360 px                                      |
| Call or WhatsApp from any record                                              | Phase 1 scope (device dialer, broker's own WhatsApp)            |
| Tasks typed the way you say them ("Call Rahul tomorrow 5pm")                  | Phase 1 scope                                                   |
| Earnings by month and by area                                                 | Phase 1 scope                                                   |
| Your clients and contacts are only yours                                      | Landing page promise; keep it true in the privacy policy        |
| Founder sets up every new broker personally                                   | Landing page promise; capacity in section 5                     |

Never use: user counts, "#1", "trusted by", ratings, testimonials we do not have,
a founding "places left" number before real paid subscriptions exist.

---

## 4. Competitor read: Follow Up Boss

Follow Up Boss (FUB) is a strong product in a market we are not entering. Learn
from how it grows; do not fight it head on.

|                   | Follow Up Boss                                                                                               | Ogently                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Owner             | Zillow (announced Nov 2023, closed Dec 2023; $399M + up to $100M)                                            | Independent                                          |
| Buyer             | US teams ("36 of the 50 highest-volume teams in the US"); `/solo-agents` returns 404                         | Independent brokers                                  |
| Price             | Grow $69/user/mo, calling +$39; Pro $499/mo (10 seats); Platform $1,000/mo                                   | One plan, ₹799 / US$19, founding ₹499 / US$9         |
| Trial             | 14 days                                                                                                      | 60 days, no card                                     |
| Currency          | USD only                                                                                                     | INR in India, USD elsewhere                          |
| Calling / texting | US and Canadian numbers only                                                                                 | Device dialer and broker's own WhatsApp, any country |
| WhatsApp          | None native (Zapier, WATI connectors)                                                                        | One tap from every record (no automation)            |
| Android app       | about 3.3 to 3.5 stars (est., third-party trackers), reviews say "slow, glitchy"                             | Phone-first web app; Play listing planned            |
| Integrations      | 250+, 200+ lead sources                                                                                      | None yet. We cannot compete here in Phase 1          |
| Organic traffic   | about 85K/mo of about 3.2M visits; top keywords are branded login terms (est., Semrush)                      | Near zero                                            |
| Content           | about 250 blog posts, about 212 integration pages, 5 comparison pages, guides, podcast, no tools or glossary | One landing page                                     |
| Community         | Private Facebook group, 18K (2023) to "20K-plus" members; daily live training                                | None yet                                             |
| Weak spots        | Price cliff $69 to $499; add-ons; learning curve; Zillow data-sharing policy (Nov 2025) drew coach criticism |                                                      |

**What to copy from FUB:**

1. **Community as the moat.** Their Facebook group and daily live training keep
   customers. Our version: a WhatsApp Community plus weekly live sessions in
   Hindi and English.
2. **Integration pages as SEO.** About 212 pages, one per integration. Our version:
   one page per tool, template and workflow brokers search for.
3. **Scripts and templates rank.** "31 real estate text message scripts" is one
   of their content types. Our version: WhatsApp-first, Hinglish, local.
4. **Coach partnerships.** FUB works with Tom Ferry. Our version: Hindi real
   estate trainers and RERA certification institutes.

**What not to copy:** team-first messaging, demo-led sales, integration wars,
US-English-only content, a Facebook-only community.

**Use the Zillow data policy with care.** "Your clients are yours" is a fair
message because it is our own promise. Do not make claims about FUB's data use
beyond what HousingWire reported, and do not build campaigns on it. Our buyers
in India do not use FUB.

### Indian rivals to watch

Play installs and ratings read from Google Play India listings on 2027-01-01.
Prices from Capterra, Software Advice and third-party sites on the same date
(est. where marked). Check again before any public comparison.

| Product                                  | Price                                               | Play         | Note                                     |
| ---------------------------------------- | --------------------------------------------------- | ------------ | ---------------------------------------- |
| Privyr                                   | Free for 1 to 3 users; Pro about $10/user/mo (est.) | 100K+, 4.4   | Closest to our user; WhatsApp lead inbox |
| Sell.Do                                  | Quote, 5-user minimum                               | 10K+, 3.5    | Developers and large brokerages          |
| LeadSquared                              | About $25 to $100/user/mo                           | 1M+, 4.5     | Enterprise, cross-industry               |
| Kylas                                    | About ₹12,999/mo flat                               | 10K+, 4.0    | SMB sales CRM                            |
| Zoho CRM                                 | Free for 3; ₹800/user/mo                            | 1M+, 4.1     | General CRM                              |
| Square Connect, PropertyPistol Syndicate | Free                                                | 100K+ / 10K+ | Broker networks, inventory exchange      |
| Leadrat, Buildesk, Easy Property Dealer  | varies                                              | 10K+ each    | Broker CRMs; small                       |
| MyMagnet                                 |                                                     | 10K+, 4.4    | Ships as a TWA, proving the Play route   |

---

## 5. The growth system: five engines and one scoreboard

Growth here comes from five engines. They are listed in the order they pay off.

```
1. Founder-led onboarding  ─┐
2. Product loop (shares)    ├─→ brokers who set up and stay
3. Search (web, Play, AI)   │        │
4. Social and creators      │        └─→ referrals, reviews, content
5. Partners and rooms      ─┘                  │
        ▲──────────────────────────────────────┘
```

### Engine 1: founder-led onboarding (days 1 to 90, then keep it)

This is the engine that works first. Every other engine feeds it.

- **Promise on the site already:** "We set up every new broker personally."
  Keep it, and make it real with a fixed process.
- **Guided setup:** for brokers with many listings, a 30-minute call where we
  add their first 5 listings and 5 clients together, on the broker's own phone,
  from their photos. The broker enters or confirms every item. We never ask for
  their login or OTP (there are only two roles; the team has no way to act for a
  broker, and sharing credentials is unsafe). This removes the empty-CRM
  problem, a common reason people quit a CRM in week one. A broker-started
  import is a later option for the backend.
- **15-minute first call** in Hindi or English: add one listing together, share
  it to the broker's own WhatsApp, book one visit, type one task.
- **Day 3, 7, 14, 30 check-ins** by personal WhatsApp message (one to one, from
  the founder's number, to people who signed up; not bulk).
- **Consent before contact:** we call or message only people who know us, who
  were introduced by someone who asked them first, or who messaged us first.
  Cold commercial calls from a personal 10-digit number break the TRAI 2025
  rules (section 11). Log how each person agreed.
- **Tag assisted accounts** in the weekly report so guided setups do not hide a
  weak self-serve setup rate.
- **Capacity:** one person can run about 8 to 10 first calls a day (target). If
  the queue passes 3 days, pause public pushes, not onboarding.
- **Source list:** personal contacts first, then each onboarded broker's
  introductions (ask at day 14: "Who else should not be using a notebook?").

### Engine 2: the product loop

Every shared listing is seen by clients and, often, by other brokers
(co-broking in India runs through WhatsApp groups). Today that page says nothing
about Ogently.

Small changes with a big effect (section 8 has the detail):

1. A quiet "Shared with Ogently" line at the foot of the public listing page,
   linking to the landing page with `utm_source=share`.
2. A good WhatsApp preview for shared links (title, photo, price through
   `PriceWithCommission` rules, no address).
3. A "share to status" image: a clean listing card a broker can post to
   WhatsApp Status or Instagram Stories, with a small Ogently mark.
4. An invite link per broker with a manual reward (decision needed, section 11).

### Engine 3: search (web, Play Store, AI answers)

Section 6. Build a library of useful public pages, list on Google Play, get
listed where AI engines read.

### Engine 4: social and creators

Section 7. Short video in Hinglish, a WhatsApp Community, and paid
collaborations with mid-size Hindi real estate creators.

### Engine 5: partners and rooms

- **NAR-India member associations:** NAR-India claims 50,000+ realtors across
  local associations; its 2026 convention drew about 1,800 people. Offer a free
  45-minute "follow-up system for brokers" workshop at 2 to 3 local chapters
  (APP Delhi NCR, Coimbatore Association of Realtors, Pune and Mumbai bodies).
- **RERA certification institutes:** MahaRERA has registered 50,673 agents
  (31,980 active, May 2025), and the Certificate of Competency has been
  mandatory since May 2023. New agents pick their first tools during training.
  Offer institutes a co-branded "first 60 days" kit.
- **Builder channel-partner events:** builders hold CP meets with hundreds of
  brokers. Attend, do not sponsor until engine 1 is proven. Do not pitch any
  owner or builder features; they are Phase 2 and off.
- **Real estate trainers on Udemy and YouTube** (Sanat Thakur, Rohit Gaikwad and
  similar): affiliate or sponsored module once billing exists.

### The scoreboard (section 9)

One weekly number everyone watches: **active brokers this week**, meaning
brokers who did at least one real action (listing, client, visit, task, share)
on 3 or more days in the last 7.

---

## 6. Search plan: web, Play Store and AI answers

### 6.1 Fix first (week 1)

| #   | Fix                                                                                  | Where                                                                           | Why                                                                                                                                                                                                                                                                                                |
| --- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Replace "Free Real Estate CRM" and "with a free plan"                                | `lib/seo/public-pages.ts` (home)                                                | Untrue today. Suggested title: "Real Estate CRM for Brokers, Built for Your Phone". Suggested description: "The CRM for independent property brokers. Listings, clients, site visits, deals and commission in one app on your phone. 60 days free, no card." Check the social card and JSON-LD too |
| 2   | Confirm Google Search Console (Domain property via DNS)                              | DNS                                                                             | Cannot see indexing or queries without it                                                                                                                                                                                                                                                          |
| 3   | Submit sitemap in Google and Bing                                                    | Consoles                                                                        | Bing feeds ChatGPT search; Bing is already verified                                                                                                                                                                                                                                                |
| 4   | Rename `BEING_WEBMASTER_GOOGLE` env var                                              | `app/layout.tsx`                                                                | It holds the Bing code; the name will confuse whoever edits it next                                                                                                                                                                                                                                |
| 5   | Add real social profile links to the footer and `sameAs` in the Organization JSON-LD | `features/marketing/home/footer.tsx`, `components/seo/home-structured-data.tsx` | Connects the brand entity for Google and AI engines                                                                                                                                                                                                                                                |
| 6   | Reword the "any country" FAQ or fix the timezone gap                                 | `features/marketing/home/faq-data.ts`                                           | Must stay true (section 1)                                                                                                                                                                                                                                                                         |

### 6.2 Site architecture to build

Every page below goes through the existing system: add it to
`PUBLIC_PAGES` in `lib/seo/public-pages.ts`, use the metadata helper, give it
a real heading, and it joins the sitemap automatically (`docs/SEO.md`,
"Maintenance and growth"). Routes stay thin in `app/`; content and components
live in `features/marketing/` (`docs/STRUCTURE.md`). Every page uses the
design system.

| Section   | URL pattern                                    | Purpose                                                     | First pages                                                                                                                       |
| --------- | ---------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Features  | `/features/<name>`                             | Rank for "[job] app for brokers"; feed comparison pages     | share-listing, site-visits, pipeline, tasks, earnings, clients, listings                                                          |
| For       | `/for/<who>`                                   | Match how brokers describe themselves                       | independent-brokers, rental-brokers, property-dealers, new-rera-agents                                                            |
| Tools     | `/tools/<tool>`                                | Long-tail traffic with a reason to sign up                  | brokerage-calculator, rent-brokerage-calculator, co-broker-split, lakh-crore-converter, price-per-sqft                            |
| Templates | `/templates/<name>`                            | Problem searches; shareable on WhatsApp                     | whatsapp-follow-up-messages, site-visit-checklist, client-requirement-form, listing-description-examples, owner-first-call-script |
| Compare   | `/compare/<rival>` and `/alternatives/<rival>` | High-intent and most-cited by AI                            | ogently-vs-whatsapp-and-excel, follow-up-boss, privyr, sell-do, zoho-crm, bitrix24                                                |
| Guides    | `/guides/<slug>`                               | How-tos that answer one question each                       | how-to-manage-property-leads-on-whatsapp, how-to-track-site-visits, how-to-calculate-brokerage-in-india                           |
| Pricing   | `/pricing`                                     | A plain, quotable pricing page for AI answers and listicles | one page, read from `config/pricing.ts`                                                                                           |
| Hindi     | `/hi/...`                                      | Hindi versions of the top tools and templates               | after the English page proves itself; add hreflang then                                                                           |

**Tools, accuracy rule:** any rate (GST on brokerage, TDS under section 194H,
stamp duty) must be checked by a chartered accountant, show the date it was
checked, and link the official source. A wrong tax number on a calculator does
more harm than no calculator.

**Comparison pages, honesty rule:** prices and features dated and sourced, a
"who should not switch" paragraph (US teams on Zillow leads should stay on FUB),
no screenshots of rivals' apps, brand names used only to name the product.
Honest comparison pages are the ones AI engines quote.

**Do not build:** one page per city with swapped names ("real estate CRM in
Nagpur", "... in Indore"). Google treats that as scaled content abuse. Add a
city page only when it has real local content (local brokerage norms, RERA
office, association), written by someone who knows it.

### 6.3 Keyword clusters (verify volumes before writing)

We found no reliable India or Hindi volumes. Week 1 task: run Google Keyword
Planner for India (English and Hindi) and Google Search Console once data
arrives. Start with these clusters:

| Cluster               | Example queries                                                                                  | Page type                         | Priority |
| --------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------- | -------- |
| Property dealer tools | property dealer app, property dealer CRM, broker app, real estate broker app                     | For, Features, Play               | P1       |
| India CRM             | real estate CRM India, CRM for real estate agents India, free real estate CRM                    | Home, Compare, Pricing            | P1       |
| Brokerage maths       | brokerage calculator, property brokerage calculation, rent brokerage one month, commission split | Tools                             | P1       |
| WhatsApp work         | WhatsApp messages for property clients, real estate follow-up message, property lead follow-up   | Templates, Guides                 | P1       |
| Site visits           | site visit checklist, how to track site visits, site visit report format                         | Templates, Features               | P2       |
| Alternatives          | Follow Up Boss alternative, Privyr alternative, Sell.Do alternative, cheaper real estate CRM     | Compare                           | P2       |
| Hindi / Hinglish      | property dealer ke liye app, broker ka hisab kitab app, real estate CRM kya hai                  | Hindi pages, YouTube              | P2       |
| New agents            | RERA agent registration, how to become a property dealer                                         | Guides (link to official sources) | P3       |

### 6.4 Publishing pace

- Days 15 to 60: 12 pages (pricing, 4 features, 2 for-pages, 2 tools, 3 templates).
- Days 61 to 120: 2 pages a week (tools, templates, comparisons, guides).
- Days 121 to 365: 2 to 3 pages a week plus Hindi versions of the top 10.
- Every page: one clear job, a real example, a link into the product ("Try this
  in Ogently, 60 days free"), and a share-to-WhatsApp button.
- Review each page 60 days after publishing. Improve or merge pages that get no
  impressions. Never publish filler to hit a count.

### 6.5 Links that a new domain can actually earn

1. Directory and review profiles: G2, Capterra (with GetApp and Software
   Advice), Techjockey, SoftwareSuggest, Techimply. Free listings.
2. Inclusion in India roundups that already rank: ProptechBuzz, SoftwareSuggest,
   vendor-neutral "best real estate CRM India" lists. Pitch with a short,
   factual product note and a demo login.
3. Tools that others link to: the brokerage calculator is the most linkable page
   we can make.
4. Founder story in Indian startup and proptech press (YourStory, Inc42,
   ProptechBuzz, local business papers) once 50 brokers are active.
5. Association and institute pages that list partners.
6. Guest sessions on broker training YouTube channels (video description links).

### 6.6 Google Play listing (TWA)

The app is already an installable web app. A Trusted Web Activity wraps it for
Play without a rewrite. MyMagnet, a broker platform with 10K+ installs, ships
this way.

| Step                       | Detail                                                                                                                                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Developer account          | Organization account (needs a D-U-N-S number, reportedly exempt from the tester rule). A personal account made after 13 Nov 2023 must run a closed test with 12+ testers for 14 days: use onboarded brokers |
| Build                      | `bubblewrap init --manifest=https://ogently.com/manifest.webmanifest`, then `bubblewrap build`                                                                                                              |
| Verification               | Serve `/.well-known/assetlinks.json` with the Play signing and upload key SHA-256 fingerprints. Without it the app opens with browser chrome                                                                |
| Quality                    | No offline crash (an offline page exists: `app/offline`), no 404 or 5xx on navigation                                                                                                                       |
| Title (30 chars max)       | "Ogently: Property Dealer CRM" (27). Indian Play search says "property dealer", not "realtor"                                                                                                               |
| Short description (80 max) | "Listings, clients, site visits and commission for property brokers."                                                                                                                                       |
| Not allowed                | "#1", "Best", "Free" in title or icon; repeated keywords; price in the title                                                                                                                                |
| Screenshots                | Real 360 px screens with a short caption each: share listing, today's visits, pipeline, earnings                                                                                                            |
| Payments                   | When billing ships, the Play build must use Play Billing or India's user-choice billing, or hide checkout. Never link out to web checkout inside the Play app                                               |
| Reviews                    | Ask happy brokers, one to one, after a good moment (first closed deal). Never offer rewards for ratings                                                                                                     |

The FAQ says "nothing to install". After the Play listing exists, update it to
"Open it in your browser, or install it from Google Play."

### 6.7 AI answers (ChatGPT, Perplexity, Google AI Overviews)

What gets cited for software questions: review sites and comparison pages first
(one study of 44,466 B2B answers found 27.5% of AI Overview citations go to
review and comparison sites), then listicles, YouTube and Reddit.

1. G2 and Capterra profiles complete, with genuine reviews from real users.
2. A `/pricing` page and comparison pages written in plain facts, easy to quote.
3. One consistent description everywhere (site, Play, G2, LinkedIn, YouTube):
   "Ogently is a phone-first CRM for independent real estate brokers."
4. YouTube how-tos with full descriptions and chapters.
5. Organization JSON-LD with `sameAs` links to every real profile.
6. Every month, ask ChatGPT, Perplexity and Google "best CRM for property
   brokers in India" and five other fixed prompts; log whether we appear and
   which sources they cite. Go get listed on those sources.

---

## 7. Social media plan

### 7.1 Where brokers are, and what each channel is for

| Channel                                                        | Role                                                          | Who runs it              | Cadence (target)                                               |
| -------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------- |
| **WhatsApp** (founder's number, Status, a Community for users) | Onboarding, support, retention, referrals                     | Founder + community lead | Daily Status; Community posts 3 a week; live Q&A weekly        |
| **Instagram** Reels, Stories                                   | Discovery in India; brand feel                                | Content lead             | 4 Reels a week, Stories daily                                  |
| **YouTube** Shorts + long tutorials (Hindi and English)        | Search, trust, AI citations, training                         | Content lead + founder   | 3 Shorts a week; 2 long videos a month                         |
| **Facebook** page + taking part in broker groups               | Reach older brokers; groups for listening and helping         | Community lead           | Page 3 a week (reuse Reels); groups: answer, do not post links |
| **LinkedIn** (founder + company page)                          | Agencies, partners, press, investors, global English audience | Founder                  | 3 posts a week                                                 |
| **X / Threads**                                                | Build in public for the startup audience; low broker value    | Founder                  | Optional                                                       |
| TikTok                                                         | Not available in India; skip until the global push            |                          |                                                                |

Claim the same handle on every platform now (for example `@ogently`, or
`@ogentlyapp` if taken), even the ones we will not use yet.

### 7.2 Content pillars

| Pillar                          | Share | What it looks like                                                                       | Job                                   |
| ------------------------------- | ----- | ---------------------------------------------------------------------------------------- | ------------------------------------- |
| **Deal savers**                 | 35%   | 20 to 30 second problem-to-fix clips showing the real app                                | Show the product without an ad feel   |
| **Broker life**                 | 25%   | Relatable Hinglish skits: client no-show, owner changes price, client goes direct        | Reach and shares                      |
| **Scripts and templates**       | 20%   | "Message of the day" for follow-ups, owner calls, visit reminders; links to `/templates` | Saves, follows, SEO traffic           |
| **Broker spotlights**           | 10%   | Real users, real stories, with written consent                                           | Proof without fabricated testimonials |
| **Founder and build-in-public** | 10%   | What we shipped, what brokers asked for, why                                             | Trust, press, LinkedIn                |

### 7.3 Hooks that use what Ogently really does

Each one maps to a shipped feature. Write them in the language the broker speaks.

1. "Client ko listing bheji, usne owner ko direct call kar diya? Ogently ke link
   mein exact address aur owner ka number dikhta hi nahi." (share listing hides
   address and contact)
2. "Ek hi time pe do site visits book kar di? Ab nahi." (visit scheduling)
3. "Type karo 'Kal 5 baje Rahul ko call', reminder ban gaya." (plain-language tasks)
4. "Is mahine kitna kamaya, kaunse area se? Ek screen." (earnings by month and area)
5. "Notebook kho gayi toh business gaya. Phone kho gaya toh bhi data safe."
   (cloud account; confirm exact wording with the backend team)
6. "Owner ka number, client ka budget, visit ka time. Sab ek card pe." (contact
   cards)
7. English: "The listing link your clients can't use to skip you."

Never in a hook: "free CRM" (say "60 days free"), WhatsApp automation, AI, team
features, owner marketplace, lead generation.

### 7.4 Production system

- **One shoot day a week** produces 4 Reels and 3 Shorts. Phone camera, natural
  light, real brokers where possible.
- **Screen recordings** at 360 px from the real app with sample data
  (`docs/TEST-LAB.md`), never a fake screen.
- **The existing walkthrough video pipeline** (Hindi voice, in `video/`)
  produces the long tutorials and Play Store preview video.
- **Captions on every video** (most people watch muted), burned in, large type.
- **Repurpose:** one long tutorial becomes 3 Shorts, 1 carousel, 1 LinkedIn
  post, 1 template page.

### 7.5 Creators

- **Who:** mid-size Hindi real estate YouTubers and broker trainers, about 100K
  to 400K subscribers (examples: Sanat Thakur 133K, Pragat Loke 332K, Snehil
  Yadav 343K; counts from Modash, Dec 2026). Skip the biggest channels; they
  cost more and speak to buyers, not brokers.
- **What:** a real tutorial segment ("how I run my broker day on my phone"), a
  unique signup link, and a founding-price code once billing exists.
- **Rules:** always labelled as paid partnership (ASCI guidelines in India, FTC
  in the US). The creator must actually use the product on screen. No scripted
  fake results.
- **Start:** 2 creators in days 61 to 120, judged on activated brokers per rupee,
  not views.

### 7.6 Community

A WhatsApp Community for Ogently brokers (announcement group + Hindi group +
English group):

- Weekly 30-minute live session (Google Meet or YouTube Live): one feature, one
  sales skill.
- "Ask the founder" hour every two weeks.
- Only people who joined by choice. No adding numbers without consent.
- Move the best questions into `/guides` pages.

This is our answer to FUB's 20K-member Facebook group, built where our brokers
already are.

---

## 8. Product changes that make growth compound

Small, Phase 1 safe, frontend-led unless marked. Each needs its own design and
review; none promises owner or marketplace features.

| #   | Change                                                                                                                             | Files / area                                           | Notes                                                                                                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| 1   | Correct home title and description                                                                                                 | `lib/seo/public-pages.ts`                              | Section 6.1                                                                                                        |
| 2   | Capture UTM and referrer at first visit; send with signup                                                                          | `features/auth`, **backend field needed**              | Store first-touch in storage, attach to register call                                                              |
| 3   | GA4 events through GTM: `sign_up`, `first_listing`, `first_client`, `first_visit`, `first_task`, `listing_shared`, `pwa_installed` | GTM dataLayer                                          | Frontend only                                                                                                      |
| 4   | "Shared with Ogently" footer on public listings, with `utm_source=share`                                                           | `features/properties/public-property/`                 | Quiet, design system, does not compete with the broker's own info                                                  |
| 5   | Better link previews for shared listings                                                                                           | `app/property/[id]` metadata                           | Already server-rendered; check the WhatsApp preview at 360 px                                                      |
| 6   | Share-to-Status image of a listing                                                                                                 | `features/properties`                                  | Card image with a small mark; uses `PriceWithCommission` rules                                                     |
| 7   | Invite link per broker                                                                                                             | `features/referrals` exists behind `FEATURE_REFERRALS` | Turn on only with a reward the team can honour (section 11)                                                        |
| 8   | `/.well-known/assetlinks.json`                                                                                                     | `public/.well-known/`                                  | Play TWA                                                                                                           |
| 9   | Public pages system for tools, templates, compare                                                                                  | `features/marketing/`, `app/` routes                   | Section 6.2                                                                                                        |
| 10  | Fix the timezone gap                                                                                                               | Tasks, visits, dashboard (`docs/PHASES.md`)            | Unlocks marketing outside India                                                                                    |
| 11  | DPDP-ready notice for brokers about client data                                                                                    | Privacy policy, onboarding                             | DPDP duties enforceable from about 13 May 2027                                                                     |
| 12  | Public broker profile page                                                                                                         | Exists behind `FEATURE_PUBLIC_PROFILE_URL`             | Strong SEO and sharing asset; needs a discovery and consent policy (`docs/SEO.md`, point 2) before it is indexable |

---

## 9. Measurement

### Funnel and definitions

| Stage                  | Definition                                                     | Source                  |
| ---------------------- | -------------------------------------------------------------- | ----------------------- |
| Visitor                | Session on ogently.com                                         | GA4                     |
| Signup                 | Account created                                                | Backend + GA4 `sign_up` |
| Set up                 | 1 listing + 1 client + 1 visit or task within 7 days of signup | Backend events          |
| Active broker (weekly) | Real action on 3+ of the last 7 days                           | Backend                 |
| Retained               | Active in week 4 after signup                                  | Backend                 |
| Paying                 | Subscribed after the trial (once billing exists)               | Billing                 |
| Referrer               | Brought at least one broker who set up                         | UTM / invite link       |

### Targets (goals, not forecasts, never published)

| By                     | Signups | Set up | Active weekly | Paying                                |
| ---------------------- | ------- | ------ | ------------- | ------------------------------------- |
| Day 75 (15 Mar 2027)   | 100     | 60     | 35            | billing ready                         |
| Day 120 (1 May 2027)   | 300     | 180    | 100           | first 20 paying                       |
| Day 240 (end Aug 2027) | 1,500   | 800    | 400           | 50 founding filled, 200 paying in all |
| Day 365 (end Dec 2027) | 5,000   | 2,500  | 1,200         | 700                                   |

The first trials started in mid-January end in mid-March, so early paid
numbers stay small. Reset every target once the first cohort's real
trial-to-paid rate is known (roadmap task 2.17).

**Source of truth:** a weekly backend cohort report by signup week and source
(roadmap task 0.15), plus a spend log. GA4 is useful for page behaviour but
misses blocked and installed-app sessions, so it does not count set-up or
retention.

### Search scoreboard

- Google Search Console: impressions, clicks, and average position for the 40
  target queries (list kept in a sheet).
- Play Console: store listing visitors, install rate, rank for "property dealer
  CRM", "broker app", "real estate CRM" on Play India.
- Monthly AI answer check (section 6.7).
- Referring domains (Search Console links report).

### Weekly growth review (30 minutes, every Monday)

1. Active brokers this week vs last.
2. Signups by source (UTM).
3. Set-up rate of last week's signups, and why the others stalled (call 3 of them).
4. Content shipped and what performed.
5. One experiment to start, one to stop.

---

## 10. Phases at a glance

The checklist version of these blocks, with one task at a time and a done
mark for each, is [`ROADMAP.md`](ROADMAP.md). If the two disagree, update
this section to match the roadmap.

| Phase                          | Dates (plan)          | What it is about                                                                                                                                                                                         | Gate to move on                                                                                       |
| ------------------------------ | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 0. Foundation                  | 1 to 14 Jan 2027      | Remove untrue claims, founder decisions, find the day-60 deadline and start billing, Search Console, handles, runbook, first 100-name list; measurement as a parallel track                              | Site true, decisions written, billing started, runbook and list ready                                 |
| 1. Founding brokers by hand    | 15 Jan to 15 Mar 2027 | Onboard 5 to 10 brokers a day, "Shared with Ogently", 12 public pages, WhatsApp Community, first Reels, directory profiles, Play build and compliance; timezone fix and billing build as parallel tracks | 60% of non-assisted signups set up, billing live or extension carried out, 12 pages, Play build ready |
| 2. Make search and social work | 15 Mar to 30 Apr 2027 | Play listing, comparison pages, 2 pages a week, roundup pitches, 4 Reels + 3 Shorts a week, Hindi tutorials, 2 creators, first workshop, invite links, real founding counter, DPDP notices               | Search clicks on 10 target queries, Play live, cost per set-up broker known, DPDP live                |
| 3. Scale what works            | May to Aug 2027       | Double the best channel, Hindi pages, more workshops, RERA institute, Meta and Google tests, press, GCC test (after timezone fix), community lead, public profiles if approved                           | 400 active brokers a week, one paid channel with known cost                                           |
| 4. Own the category            | Sep to Dec 2027       | Broker survey report, in-person meet, global English push, query and Play rank audits, private Phase 2 messaging, 2028 roadmap                                                                           | Audits recorded, 2028 roadmap written                                                                 |

### With more money

| Monthly budget | What it adds                                                                                        |
| -------------- | --------------------------------------------------------------------------------------------------- |
| About ₹0       | Everything above except creators and ads. Slower content pace                                       |
| About ₹50K     | 2 creator collaborations a month, small Meta tests, a part-time video editor                        |
| About ₹2L+     | Full-time community lead, weekly creator collaborations, Google Ads, association event sponsorships |

Spend follows proof: no paid scale until set-up rate and week-4 retention are known.

---

## 11. What we can do and what we cannot

### We can

- Say: 60 days free, no card; one plan with everything; ₹799 / US$19 a month;
  founding ₹499 / US$9 for the first 50 who subscribe; yearly pays 10 months.
- Show the real product: share listing privacy, visits, pipeline, tasks,
  earnings, call and WhatsApp from any record, works on cheap Android phones.
- Publish tools, templates, guides, comparison pages, a pricing page.
- List on Google Play through a TWA.
- List on G2, Capterra, Techjockey and similar, and ask real users for honest reviews.
- Message brokers one to one who know us, were introduced with their
  agreement, signed up, or messaged us first, from a personal or WhatsApp
  Business app number.
- Run workshops, association sessions, creator partnerships (labelled).
- Guide a broker through adding their first listings on their own phone.
- Compare ourselves to rivals with dated, sourced facts.

### We cannot (yet): product scope

| Not allowed                                                                 | Why                                                                              |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Advertise owner accounts, the marketplace, "request to represent"           | Phase 2, off behind `FEATURE_PLATFORM_OWNER`                                     |
| Promise WhatsApp automation, bulk WhatsApp, API messaging                   | Deferred scope                                                                   |
| Promise AI features (listing writer, lead scoring, matching)                | Deferred scope                                                                   |
| Promise team accounts or team management                                    | Deferred scope; FAQ says "Not yet"                                               |
| Promise lead generation or portal lead sync (99acres, MagicBricks, Housing) | Not built; FUB's moat, not ours in Phase 1                                       |
| Take payments in the app or show a real founding counter                    | Billing not built; `FOUNDING_CLAIMED` stays `null` until real paid subscriptions |
| Index shared listing pages                                                  | They are private shares, always noindex (`docs/SEO.md`)                          |
| Offer in-app ratings, reviews or chat                                       | Deferred scope                                                                   |
| Market outside IST time zones                                               | Scheduling uses `Asia/Kolkata` (known gap)                                       |

### We cannot: honesty

| Not allowed                                                   | Why                                      |
| ------------------------------------------------------------- | ---------------------------------------- |
| "Free CRM", "free plan", "#1", "best", "trusted by X brokers" | Untrue or unprovable; hard constraint 12 |
| Invented testimonials, user counts, ratings, logos            | Hard constraint 12; FTC fake-review rule |
| Made-up "places left"                                         | `FOUNDING_CLAIMED` rule                  |

### We cannot: law and platform rules

| Not allowed                                                                                                              | Rule                                                                               |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Bulk SMS or calls to scraped RERA or portal numbers; cold commercial calls to anyone who has not agreed, even one by one | TRAI TCCCPR / DLT; 2025 amendment bars commercial use of ordinary 10-digit numbers |
| Asking a broker for their login or OTP to "set it up for them"                                                           | Account security; there is no team or admin role                                   |
| WhatsApp blasts to people who never opted in; unofficial bulk-sender tools                                               | WhatsApp Business policy; numbers get banned                                       |
| Adding brokers to groups without consent; mass-joining and link-dropping in Facebook groups                              | Meta spam policy, and it burns trust                                               |
| Fake, bought or reward-for-rating reviews (Play, G2, Capterra)                                                           | Platform policies; FTC rule, about $51,744 per violation in 2024 (adjusted yearly) |
| "Free", "#1", "Best" or price in the Play title or icon; keyword stuffing                                                | Google Play metadata policy                                                        |
| Linking to web checkout from inside the Play app                                                                         | Google Play payments policy                                                        |
| Hundreds of templated city pages                                                                                         | Google scaled content abuse policy                                                 |
| Cold email to UK or EU sole traders; US email without opt-out and address                                                | PECR / GDPR; CAN-SPAM                                                              |
| Upvote rings, sockpuppet Reddit accounts                                                                                 | Product Hunt, HN, Reddit rules                                                     |
| Unlabelled creator deals                                                                                                 | ASCI (India), FTC (US)                                                             |
| Collecting client data without proper notice after May 2027                                                              | DPDP Act 2023 and 2025 Rules                                                       |

Public RERA agent lists may be used to check or personalise a one-to-one
message. They may never feed bulk outreach. The legal status of scraping them
under DPDP is unclear; get legal advice before any use beyond that.

### We cannot: reality

- Rank for "real estate CRM" or "best CRM for real estate agents" in 2027.
- Beat FUB in the US: no MLS/IDX, no US texting, no lead-source integrations.
- Grow faster than onboarding capacity without hurting the "we set you up
  personally" promise.
- Expect Product Hunt or Hacker News to bring brokers. They bring links and
  startup attention; treat them as a one-day press moment in Phase 3 (roadmap 3.8).

---

## 12. Decisions only the founders can make

The checklist version is roadmap task 0.3 (decisions) and 0.4 / 0.5 (billing).

1. **Billing.** Needs a registered business and GST registration for Razorpay
   KYC; the Terms promise GST-inclusive prices in India. The first real
   signup's trial ends 60 days after it started; then the account goes
   read-only. Find that date now (roadmap 0.4), start
   Razorpay KYC and a dated billing build plan (0.5), or decide in writing to
   extend the first cohort's trial. This is the single biggest risk in this plan.
2. **Domain.** ogently.com is live in production, but the domain is still an
   open question in `AGENTS.md`. Confirm it; the Play app and Search Console
   depend on it.
3. **Marketing allowed.** `AGENTS.md` says users are onboarded by hand, "not
   through marketing or paid acquisition". This plan adds content, creators and
   later ads. Confirm and update `AGENTS.md`.
4. **Beachhead.** India first for outbound and paid effort, global for SEO only,
   until the timezone gap is fixed.
5. **Budget.** Pick a row in "With more money" (section 10).
6. **Referral reward.** What does a broker get for bringing a broker who sets up?
   (For example, one month free each, honoured by hand until billing does it.)
   It must be true and deliverable before invite links go on.
7. **Play developer account and Play billing.** Organization (D-U-N-S) or
   personal with a 12-tester closed test; and if checkout ever appears in the
   Play app, Play Billing or user-choice billing (otherwise no checkout there). Suggested
   default for 2027: no checkout in the Play app.
8. **Public broker profiles.** Turn on `FEATURE_PUBLIC_PROFILE_URL` and make
   profiles indexable? Strong for SEO and sharing; needs a consent and discovery
   policy first.
9. **Hindi in the app.** Videos and templates will be Hindi and Hinglish; the
   app is English only. Decide "not now" or "plan it" as a scope question.
10. **Who runs it.** Founder-only until day 60, then a community lead?

Other open questions in `AGENTS.md` (pipeline stage names, Phase 2 start) stay
with the founders.
