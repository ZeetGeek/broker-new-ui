# Ogently marketing and SEO roadmap

The step-by-step task list for getting more brokers to find Ogently, sign up,
set up, and stay. We work through it in order, one task at a time.

- **Why each task exists, the research and the rules:** [`STRATEGY.md`](STRATEGY.md)
  (section numbers below, like "S6.1", point there).
- **Product and scope rules that every task obeys:** `AGENTS.md` (Phase 1
  brokers only, no fabricated claims, prices only from `config/pricing.ts`).

Started 2027-01-01.

---

## ▶ Now working on

**0.1 Fix the untrue home title and description**

_When a task is done, tick it, fill its `Done` line, move this pointer to the
next open task, and update the progress table._

---

## Progress

| Phase                          | Dates (plan)          | Done   | Gate passed |
| ------------------------------ | --------------------- | ------ | ----------- |
| 0. Foundation                  | 1 to 14 Jan 2027      | 0 / 19 | No          |
| 1. Founding brokers by hand    | 15 Jan to 15 Mar 2027 | 0 / 22 | No          |
| 2. Make search and social work | 15 Mar to 30 Apr 2027 | 0 / 17 | No          |
| 3. Scale what works            | May to Aug 2027       | 0 / 11 | No          |
| 4. Own the category            | Sep to Dec 2027       | 0 / 7  | No          |

---

## How to use this file

1. **Work top to bottom.** The ▶ pointer shows the one task in progress. A task
   may run alongside it only if nothing blocks it (its `Needs` line says what
   must be done first). Tasks marked **parallel track** run alongside the main
   line from the day they start.
2. **Marking a task done:**
    - change `- [ ]` to `- [x]`
    - fill the `Done` line: date, **the person's name**, and proof (a link, a
      screenshot path, a command output, a number)
    - move the ▶ pointer to the next open task
    - add 1 to the phase's count in the progress table
    - Example:
        ```
        - [x] **0.6 Confirm Google Search Console**
          - Done: 2027-01-03, <name>. Domain property verified by DNS; screenshot in drive.
        ```
3. **A task cannot be done?** Leave it unticked, add `Blocked: <reason>, <date>`,
   and move the pointer to the next task that is not blocked.
4. **A phase ends only when its Gate boxes are all ticked.** Dates are plans;
   gates are rules. If the dates pass first, the gate still decides.
5. **Who:**
    - **Dev**: code in this repo (Claude Code can do these with you)
    - **Backend**: needs the separate `broker-backend` repo
    - **Founder**: decisions, accounts, calls, money
    - **Marketing**: content, social, outreach (a founder until someone is hired)
6. **Effort:** S = under half a day, M = 1 to 3 days, L = a week or more.
7. **Never tick a box without proof.** "Looks done" is not done.
8. **Targets are not tasks.** Signup and revenue goals live in `STRATEGY.md` S9
   and in the gates. We never publish them.

---

## Phase 0. Foundation (1 to 14 Jan 2027)

Goal: stop saying anything untrue, know our deadlines, see our own numbers,
and get ready to onboard.

- [x] **0.1 Fix the untrue home title and description** · Dev · S · S6.1
    - The live title says "Free Real Estate CRM" and the description says "with a
      free plan". Pricing is 60 days free, then paid.
    - Edit `home` in `lib/seo/public-pages.ts`. Suggested title: "Real Estate CRM
      for Brokers, Built for Your Phone". Suggested description: "The CRM for
      independent property brokers. Listings, clients, site visits, deals and
      commission in one app on your phone. 60 days free, no card."
    - Check that the social card text and the home JSON-LD say nothing untrue.
    - Run `npm run check` and `npm run test`; deploy; check with
      `curl -s https://ogently.com | grep "<title>"`.
    - Done when: the live page shows the new title and description.
    - Progress 2027-01-01 (Claude Code): code done, **waiting for deploy**.
        - `lib/seo/public-pages.ts`: new title and description; trial length
          reads `TRIAL_DAYS`. Import is relative because `next.config.ts` loads
          this file and cannot resolve `@/`.
        - JSON-LD (`components/seo/home-structured-data.tsx`): removed the stale
          "Free and Pro plans" comment; `operatingSystem` now says "Web browser
          (Android, iOS, Windows, macOS)" so it does not suggest native apps.
          Offers, prices and features were already true.
        - Social card ("Real estate CRM for brokers"): already true, unchanged.
        - New test in `lib/seo/metadata.test.ts` fails if the home copy ever says
          "free plan" or "free CRM" again; 4 of 4 SEO tests pass.
        - `npm run typecheck` passes; the changed files lint and format clean.
          `npm run lint` has 13 errors and `npm run test` 4 failures, all in
          untouched files and present before this change (same 4 failures with
          the change removed).
        - Local check on `http://127.0.0.1:3000`: new title and description
          render, no console errors, `/social-card` returns a PNG.
    - Done:

- [ ] **0.2 Make the "any country" FAQ answer true** · Dev + Founder · S · S1
    - The FAQ says "Yes" to every country, but visit and task times follow India
      time (`Asia/Kolkata`), a known gap in `docs/PHASES.md`. Reword the answer
      now; task 1.21 fixes the gap itself.
    - Also check the line "prices show in its currency": listing prices do, the
      plan price is INR or USD only. Make the sentence say which.
    - Founder approves the wording. Edit `features/marketing/home/faq-data.ts`; the
      FAQ JSON-LD reads the same file.
    - Done when: the live answer is true for a broker outside India.
    - Done:

- [ ] **0.3 Founders make the key decisions** · Founder · S · S12
    - Write each answer below, and update `AGENTS.md` where it changes a product
      rule:
        1. **Domain:** confirm ogently.com is the official production domain (it is
           an open question in `AGENTS.md`). Tasks 0.6 and 1.18 hardcode it.
        2. **Marketing allowed:** `AGENTS.md` says users are onboarded by hand, "not
           through marketing or paid acquisition". Confirm this roadmap replaces that
           line, and update `AGENTS.md`.
        3. India first for outreach and ads, global for SEO only, until 1.21 ships? (yes / no)
        4. Monthly budget row (about ₹0, about ₹50K, about ₹2L+; STRATEGY S10).
        5. Referral reward for a broker who brings a broker who sets up.
        6. Play developer account: organization (D-U-N-S) or personal. If billing is
           ever offered inside the Play app: Play Billing, user-choice billing, or no
           checkout in the Play app.
        7. Public broker profiles: turn on and make indexable, later, or never.
        8. Hindi in the app UI: raise as a scope question (the app is English only;
           our videos will be Hindi). Decide "not now" or "plan it".
        9. Who runs marketing until day 60, and after.
    - Done when: all nine answers are written below.
    - Answers:
    - Done:

- [ ] **0.4 Find our real day-60 deadline** · Backend · S · S12
    - Look up the earliest real (non-test) broker signup in the production
      database. Its day 60 is when the first account goes read-only.
    - Write the date here and in 0.5.
    - Done when: the date is written below.
    - Deadline:
    - Done:

- [ ] **0.5 Start billing now** · Founder + Backend · M (to start) · S12
    - Billing is a large backend job: Razorpay account and KYC, plans, subscriptions,
      webhooks, read-only enforcement, receipts. It cannot wait for Phase 1.
    - Business basics first: a registered business entity and GST registration
      (Razorpay KYC asks for them). The Terms say "Prices in India include GST",
      so ₹499 and ₹799 are charged GST-inclusive; the billing build must do that.
    - Steps: open the Razorpay account and start KYC; the backend writes a build
      plan with milestone dates that finish before the deadline from 0.4; if it
      cannot finish in time, the founder decides the trial extension for the first
      cohort now and writes it here.
    - Done when: KYC submitted and a dated billing plan (or a written extension
      decision) is linked here. The build itself is task 1.22.
    - Done:

- [ ] **0.6 Confirm Google Search Console** · Founder · S · S6.1
    - Needs: 0.3 item 1.
    - Add ogently.com as a Domain property (DNS TXT record) so every subdomain and
      protocol is covered.
    - Done when: Search Console shows the Domain property verified.
    - Done:

- [ ] **0.7 Submit the sitemap to Google and Bing** · Founder · S · S6.1
    - Needs: 0.1, 0.6.
    - Submit `https://ogently.com/sitemap.xml` in Google Search Console and Bing
      Webmaster Tools (Bing is already verified). Use URL Inspection on the home
      page and request indexing.
    - Done when: both consoles show the sitemap read with no errors.
    - Done:

- [ ] **0.8 Rename the Bing verification variable** · Dev + Founder · S · S6.1
    - `app/layout.tsx` reads `BEING_WEBMASTER_GOOGLE`, but it holds the Bing
      `msvalidate.01` code. Rename it to `BING_SITE_VERIFICATION` in code and in the
      hosting environment at the same time, then rebuild.
    - Done when: the live page still shows the `msvalidate.01` meta tag.
    - Done:

- [ ] **0.9 Claim the brand handle on every platform** · Founder · S · S7.1
    - Same handle everywhere (for example `@ogently`, or `@ogentlyapp` if taken):
      Instagram, YouTube, Facebook page, LinkedIn company page, X, Threads.
    - Same profile photo (the Ogently app icon), same bio (task 0.17), link to the
      site.
    - Done when: the six live profile URLs are pasted below.
    - Done:

- [ ] **0.10 Link the profiles from the site** · Dev · S · S6.1
    - Needs: 0.9.
    - Add the profile links to `features/marketing/home/footer.tsx` and as `sameAs`
      on the Organization in `components/seo/home-structured-data.tsx`.
    - Done when: the live footer links work and the Schema Markup Validator shows
      `sameAs`.
    - Done:

- [ ] **0.11 Write the onboarding runbook** · Founder (Claude can draft) · S · S5
    - One page at `docs/marketing/ONBOARDING-RUNBOOK.md`:
        - **How we reach people:** only people who know us, or who were introduced
          by someone who asked them first, or who messaged us first. No cold calls
          from a personal number (TRAI rules, STRATEGY S11). Log how each person agreed.
        - **The 15-minute first call**, done on the broker's own phone while we
          guide: add a listing, share it to their WhatsApp, book a visit, type a
          task. We never ask for their login or OTP.
        - Check-in messages for days 3, 7, 14 and 30, in Hindi and English.
        - The day-14 introduction ask.
        - What to note after each call: language, what confused them, what they liked.
    - Done when: the runbook is written and dry-run once with a teammate.
    - Done:

- [ ] **0.12 Build the first list of 100 brokers** · Founder · M · S5
    - Personal contacts and people they introduce (with the introducer asking
      first). Name, city, rentals or resale, how we know them, how they agreed to
      hear from us. Private sheet, not in this repo.
    - Done when: the sheet has 100 rows.
    - Done:

- [ ] **0.13 Track the signup funnel in GA4** · Dev · M · S8 · parallel track
    - Push these events to the GTM `dataLayer` and map them to GA4:
      `sign_up`, `first_listing`, `first_client`, `first_visit`, `first_task`,
      `listing_shared`, `pwa_installed`. No personal data in events.
    - GA4 shows web behaviour. It is not the source of truth for set-up and
      retention (ad blockers and installed apps miss events); 0.15 is.
    - Done when: a test account's events show in GA4 DebugView.
    - Done:

- [ ] **0.14 Record where each signup came from** · Dev + Backend · M · S8 · parallel track
    - Save the first-visit UTM tags and referrer in the browser; send them with the
      register call; the backend stores them on the account.
    - Done when: a test signup from `?utm_source=test` shows `test` on the account.
    - Done:

- [ ] **0.15 Weekly cohort report and spend log** · Backend + Founder · M · S9 · parallel track
    - Needs: 0.14 for the source column.
    - Backend: a weekly report from the database, by signup week and source:
      signups, set up (1 listing + 1 client + 1 visit or task in 7 days), active
      this week (real action on 3+ of the last 7 days), active in week 4, paying.
      Accounts we helped on a call are tagged "assisted".
    - Founder: a spend log sheet (date, channel, amount, what it bought) so each
      channel has a cost per set-up broker.
    - Done when: the first weekly report is produced and the sheet exists.
    - Done:

- [ ] **0.16 Get real search volumes** · Marketing · S · S6.3
    - Google Keyword Planner, location India, languages English and Hindi, for the
      clusters in S6.3. Keep the top 40 as the target query list.
    - Save to `docs/marketing/KEYWORDS.md` (query, monthly volume, competition,
      target page).
    - Done when: `KEYWORDS.md` lists 40 target queries with volumes.
    - Done:

- [ ] **0.17 Write the brand lines used everywhere** · Marketing (Claude can draft) · S · S6.7
    - One sentence ("Ogently is a phone-first CRM for independent real estate
      brokers."), a 150-character bio, an 80-character Play short description, a
      300-word "about" paragraph. No claim that STRATEGY S3 does not back.
    - Save to `docs/marketing/BRAND-LINES.md`.
    - Done when: the file exists.
    - Done:

- [ ] **0.18 Record where we stand in AI answers** · Marketing · S · S6.7
    - Ask ChatGPT, Perplexity and Google (AI Overview) these 6 prompts; log whether
      Ogently appears and which sources are cited:
        1. best CRM for property brokers in India
        2. real estate CRM app for property dealers
        3. cheap alternative to Follow Up Boss
        4. CRM for independent real estate agents
        5. app to track site visits for brokers
        6. how to manage property leads on WhatsApp
    - Save to `docs/marketing/AI-ANSWERS.md` with the date.
    - Done when: the baseline table exists.
    - Done:

- [ ] **0.19 Test on a real cheap Android phone** · Dev + Founder · S · S3
    - The site claims it works on low-cost Android phones. So far that rests on
      360 px browser tests. Use a real phone in the ₹7,000 to ₹10,000 range on
      mobile data, outdoors: sign up, add a listing with photos, share it, book a
      visit. Note load times and anything that breaks.
    - Done when: results written below and any blocker fixed or logged as a task.
    - Done:

**Gate 0 (all ticked before outreach starts):**

- [ ] Nothing untrue on the live site (0.1, 0.2)
- [ ] Decisions written and `AGENTS.md` updated (0.3)
- [ ] Day-60 deadline known and billing started (0.4, 0.5)
- [ ] Runbook written and first list ready (0.11, 0.12)

Tasks 0.13 to 0.15 are a parallel track: they should finish in the first weeks
of Phase 1, but they do not hold up calling people we know.

---

## Phase 1. Founding brokers by hand (15 Jan to 15 Mar 2027)

Goal: 100 signups, 60 set up (STRATEGY S9), and an onboarding call that works
every time.

- [ ] **1.1 Onboard the first 10 brokers** · Founder · M · S5
    - Use the runbook. After each call, write the notes the runbook asks for.
      Update the runbook after broker 3 and again after broker 10.
    - Done when: 10 brokers signed up, at least 6 set up, runbook updated twice.
    - Done:

- [ ] **1.2 Guided setup on the broker's phone** · Founder · S · S5
    - Brokers with many listings: book a 30-minute call and add their first 5
      listings and 5 clients together, on their phone, from their photos. The
      broker enters or confirms every item; we never hold their login or their
      client data.
    - If we ever receive photos or lists on WhatsApp to help, delete them after the
      call and record that in the runbook.
    - Later option, not now: a backend import the broker starts themselves.
    - Done when: done with 3 brokers, accounts tagged "assisted" in 0.15.
    - Done:

- [ ] **1.3 Add "Shared with Ogently" to shared listings** · Dev · S · S5, S8
    - A quiet line at the foot of `features/properties/public-property/`, linking
      to `https://ogently.com/?utm_source=share&utm_medium=listing`. Design system
      only; never louder than the broker's own details.
    - Done when: live on a real shared listing, checked at 360 px.
    - Done:

- [ ] **1.4 Check the WhatsApp preview of a shared listing** · Dev · S · S8
    - Share a real listing link in WhatsApp on the phone from 0.19. Title, photo
      and price show; address, owner and commission never do.
    - Done when: screenshot saved and any fix shipped.
    - Done:

- [ ] **1.5 Build the public content pages system** · Dev · M · S6.2
    - One pattern for marketing pages: thin route in `app/`, content and
      components in `features/marketing/`, entry in `PUBLIC_PAGES`, metadata
      helper, sitemap. Read `docs/SEO.md` and `docs/STRUCTURE.md` first.
    - Every page ends with "Try this in Ogently, 60 days free" and a
      share-to-WhatsApp button.
    - Done when: one test page is live, indexable, in the sitemap, with a correct
      canonical.
    - Done:

- [ ] **1.6 Publish `/pricing`** · Dev · S · S6.2, S6.7
    - The Terms already point to "our pricing page" and say Indian prices include
      GST, so this page must exist and show "includes GST" next to INR prices.
    - Needs: 1.5. Reads only from `config/pricing.ts`: INR and USD prices, trial,
      founding offer, yearly. Plain facts AI engines can quote.
    - Done when: live and in the sitemap.
    - Done:

- [ ] **1.7 Publish 4 feature pages** · Dev + Marketing · M · S6.2
    - `/features/share-listing`, `/features/site-visits`, `/features/pipeline`,
      `/features/earnings`. Real 360 px screens, one job per page.
    - Done when: 4 pages live.
    - Done:

- [ ] **1.8 Publish 2 "for" pages** · Dev + Marketing · S · S6.2
    - `/for/independent-brokers`, `/for/rental-brokers`.
    - Done when: 2 pages live.
    - Done:

- [ ] **1.9 Publish the brokerage calculator** · Dev + Founder · M · S6.2
    - Sale brokerage with GST and TDS, India first. **A chartered accountant checks
      every rate before launch.** Show "rates checked on <date>" and link the
      official source. Money through `lib/format/`.
    - Done when: live, CA check recorded below.
    - Done:

- [ ] **1.10 Publish the rent brokerage calculator** · Dev · S · S6.2
    - Needs: 1.9 (reuses its parts).
    - Done when: live.
    - Done:

- [ ] **1.11 Publish 3 template pages** · Marketing + Dev · M · S6.2
    - `/templates/whatsapp-follow-up-messages` (Hinglish and English),
      `/templates/site-visit-checklist`, `/templates/client-requirement-form`.
      Each message has a one-tap copy button.
    - Done when: 3 pages live.
    - Done:

- [ ] **1.12 Open the Ogently WhatsApp Community** · Founder · S · S7.6
    - Announcement group + Hindi group + English group. Only brokers who ask to
      join. Write 5 group rules.
    - Done when: 20 brokers joined by choice.
    - Done:

- [ ] **1.13 Run the first weekly live session** · Founder · S · S7.6
    - 30 minutes: one feature, one sales skill. Record it for YouTube.
    - Done when: held, recording uploaded.
    - Done:

- [ ] **1.14 Start Instagram and YouTube** · Marketing · M · S7
    - First 8 Reels and 4 Shorts from the hooks in S7.3. Real app screens,
      burned-in captions, no "free CRM", no features that are off. The app is in
      English; say so in Hindi videos ("app English mein hai, bahut simple").
    - Done when: 8 Reels and 4 Shorts published; note which 2 did best and why.
    - Done:

- [ ] **1.15 Claim review and directory profiles** · Marketing · S · S6.5
    - G2, Capterra (covers GetApp and Software Advice), Techjockey,
      SoftwareSuggest. Use the text from 0.17. Free listings only.
    - Done when: 4 live profile URLs pasted below.
    - Done:

- [ ] **1.16 Open the Google Play developer account** · Founder · S · S6.6
    - Needs: 0.3 item 6.
    - Done when: account active.
    - Done:

- [ ] **1.17 Play compliance pack** · Dev + Founder · M · S6.6
    - The Play app must never point to web checkout. Detect the Play (TWA) build
      and hide any checkout, "pay on the web" copy, and pay buttons on the
      read-only screen, unless 0.3 item 6 chose Play or user-choice billing.
    - Fill the Data safety form truthfully (what the app collects: account, phone,
      client records the broker adds, photos).
    - Default for 2027: **no checkout in the Play app**. Brokers who installed from
      Play subscribe on the website on their own. If 0.3 item 6 chooses Play Billing
      or user-choice billing instead, add a Dev + Backend task for it (Digital Goods
      API in the TWA plus backend sync of who has paid) before 2.1.
    - Privacy policy URL: `https://ogently.com/privacy`.
    - Account deletion: Play needs a web URL where users can ask for deletion.
      In-app deletion exists (`features/profile/delete-account-section.tsx`); add
      a public page or support path that explains it.
    - Done when: each item above is done and noted below.
    - Done:

- [ ] **1.18 Build the Play app (TWA)** · Dev · M · S6.6
    - Needs: 0.3 item 1, 1.16, 1.17.
    - Add `public/.well-known/assetlinks.json` with the Play signing and upload key
      fingerprints. `bubblewrap init --manifest=https://ogently.com/manifest.webmanifest`,
      then `bubblewrap build`. Test on the phone from 0.19: no browser bar, offline
      page works.
    - Done when: a signed build installs and opens full-screen.
    - Done:

- [ ] **1.19 Run the Play closed test** · Founder · M · S6.6
    - Needs: 1.18. Skip if the account type does not need it. Otherwise 12 or
      more onboarded brokers opt in for 14 days.
    - Done when: Play Console shows the requirement met, or skip reason written.
    - Done:

- [ ] **1.20 Keep onboarding 5 to 10 brokers a day** · Founder · L · S5
    - Pause outreach, not onboarding, if the queue passes 3 days. Check the weekly
      report (0.15) every Monday.
    - Done when: the Phase 1 goal (100 signups, 60 set up) shows in the 0.15 report.
    - Done:

- [ ] **1.21 Fix the timezone gap** · Dev + Backend · L · S1 · parallel track
    - Tasks, visits and dashboard use the account's time zone, not
      `Asia/Kolkata`. Remove the row from `docs/PHASES.md` known gaps, then restore
      the plain "Yes" in the country FAQ.
    - Done when: a broker set to Dubai time sees correct visit and task times;
      tests pass.
    - Done:

- [ ] **1.22 Billing live, or the first-cohort extension carried out** · Founder + Backend · L · S12
    - Needs: 0.5. **Must finish before the deadline in 0.4.**
    - Done when: a broker at day 60 can pay, or every broker in the first cohort
      has been told and given the extension in writing.
    - Done:

**Gate 1 (all ticked to start Phase 2):**

- [ ] 60% of non-assisted signups reach "set up" (0.15 report)
- [ ] Billing live, or first-cohort extension carried out (1.22)
- [ ] 12 public pages live (1.6 to 1.11)
- [ ] Play build ready for production (1.17 to 1.19)

---

## Phase 2. Make search and social work (15 Mar to 30 Apr 2027)

Goal: 300 signups, the first paying brokers, the first signups from search
(STRATEGY S9).

- [ ] **2.1 Publish the Play Store listing** · Founder + Dev · M · S6.6
    - Title "Ogently: Property Dealer CRM". Short description from 0.17. Real 360 px
      screenshots with captions. No "#1", "Best", "Free" or price in the title or
      icon.
    - Done when: the listing is live and the app installs from Play.
    - Done:

- [ ] **2.2 Update the FAQ for the Play app** · Dev · S · S6.6
    - "Nothing to install" becomes "Open it in your browser, or install it from
      Google Play."
    - Done when: live.
    - Done:

- [ ] **2.3 Publish "Ogently vs WhatsApp and Excel"** · Marketing + Dev · S · S6.2
    - What breaks when the business runs on chats and a sheet (lost follow-ups,
      double-booked visits, no commission view), and what moves into Ogently. No
      claims about other companies.
    - Done when: live.
    - Done:

- [ ] **2.4 Publish "Ogently vs Privyr"** · Marketing + Dev · M · S6.2
    - Check Privyr's current features and prices first; date and source every fact.
      Include "who should not switch".
    - Done when: live, with sources listed on the page.
    - Done:

- [ ] **2.5 Publish "Sell.Do alternative for independent brokers"** · Marketing + Dev · M · S6.2
    - Same honesty rule as 2.4.
    - Done when: live.
    - Done:

- [ ] **2.6 Publish the Follow Up Boss pages** · Marketing + Dev · M · S4, S6.2
    - Needs: 1.21 (these pages attract brokers outside India).
    - "Follow Up Boss alternative" and "Ogently vs Follow Up Boss". Say plainly
      that US teams on Zillow leads should stay on Follow Up Boss. Only dated,
      sourced facts (S4 table).
    - Done when: 2 pages live.
    - Done:

- [ ] **2.7 Publish the co-broker split calculator and 2 more templates** · Dev + Marketing · M · S6.2
    - `/tools/co-broker-split` (how two brokers split one commission);
      `/templates/owner-first-call-script`; `/templates/listing-description-examples`.
    - Done when: 3 pages live.
    - Done:

- [ ] **2.8 Keep 2 new pages a week for 6 weeks** · Marketing + Dev · L · S6.4
    - Tick a week as its 2 pages go live. Topics from `KEYWORDS.md`.
    - Weeks: [ ] 1 [ ] 2 [ ] 3 [ ] 4 [ ] 5 [ ] 6
    - Done when: 12 pages published.
    - Done:

- [ ] **2.9 Pitch 10 roundups and directories** · Marketing · M · S6.5
    - ProptechBuzz, SoftwareSuggest, vendor-neutral "best real estate CRM India"
      lists. Short factual note + demo login. Log each pitch and result.
    - Done when: 10 pitches sent, results logged.
    - Done:

- [ ] **2.10 Post 4 Reels and 3 Shorts a week** · Marketing · L · S7.1, S7.4
    - One shoot day a week. Tick a week when it's met.
    - Weeks: [ ] 1 [ ] 2 [ ] 3 [ ] 4 [ ] 5 [ ] 6
    - Done when: 6 weeks met.
    - Done:

- [ ] **2.11 Publish the first 2 long Hindi tutorials** · Marketing · M · S7.4
    - Use the walkthrough video pipeline in `video/`. Chapters and a full
      description.
    - Done when: 2 videos live on YouTube.
    - Done:

- [ ] **2.12 Run 2 creator collaborations** · Founder + Marketing · M · S7.5
    - Needs: 0.3 item 4 (budget). Mid-size Hindi real estate creators. Labelled as
      paid partnership. Unique signup link each. Judge on set-up brokers per rupee
      (0.15 report and spend log).
    - Done when: 2 published, results logged.
    - Done:

- [ ] **2.13 Run the first association workshop** · Founder · M · S5
    - 45 minutes, "follow-up system for brokers", at one NAR-India member
      association. Attendees sign up on their own phones during the session.
    - Done when: held, signups counted (UTM `utm_source=workshop`).
    - Done:

- [ ] **2.14 Turn on broker invite links** · Dev + Backend · M · S8
    - Needs: 0.3 item 5. `features/referrals` exists behind `FEATURE_REFERRALS`.
      Turn on only with a reward we can honour today.
    - Done when: a test invite credits the right broker.
    - Done:

- [ ] **2.15 Show the founding counter from real subscriptions** · Dev + Founder · S · S3
    - Needs: billing live. Set `FOUNDING_CLAIMED` in `config/pricing.ts` from real
      paid subscriptions only.
    - Done when: the live counter matches the billing system.
    - Done:

- [ ] **2.16 DPDP-ready notices** · Founder + Dev · M · S11
    - A plain notice to brokers about the client data they store and what Ogently
      does with it. Legal review. **Before 13 May 2027.**
    - Done when: live, with the legal review date recorded.
    - Done:

- [ ] **2.17 Reset the targets from real numbers** · Founder · S · S9
    - Use the first cohort's real trial-to-paid rate to rewrite the targets in
      `STRATEGY.md` S9.
    - Done when: S9 targets updated, with the date.
    - Done:

**Gate 2 (all ticked to start Phase 3's paid tests, 3.5 and 3.6; the other Phase 3
tasks may start once Phase 2 is under way):**

- [ ] Search Console shows impressions for at least 10 target queries (clicks on
      10 queries is a Phase 3 goal; a new domain needs time)
- [ ] Play listing live (2.1)
- [ ] Cost per set-up broker known for each channel (0.15 report + spend log)
- [ ] DPDP notices live (2.16)

---

## Phase 3. Scale what works (May to Aug 2027)

Goal: 1,500 signups, 400 active brokers a week, clicks from at least 10 target
queries in Search Console (STRATEGY S9).

- [ ] **3.1 Double the best channel, cut the worst** · Founder · S · S10
    - Set the cost limit: the most we will pay for one set-up broker (for example,
      no more than 3 months of their subscription). Write it below.
    - Rank channels by cost per set-up broker and week-4 retention. Write the
      decision below.
    - Done when: decision written, budget moved.
    - Done:

- [ ] **3.2 Hindi versions of the top 10 pages** · Dev + Marketing · L · S6.2
    - `/hi/...` with reciprocal hreflang (`docs/SEO.md`, point 3).
    - Done when: 10 Hindi pages live, hreflang valid.
    - Done:

- [ ] **3.3 Workshops in 3 more cities** · Founder · L · S5
    - Use the 2.13 format. Pick cities from the 0.15 report where signups already
      cluster; partner with the local association.
    - Done when: 3 held, signups counted.
    - Done:

- [ ] **3.4 One RERA training institute partnership** · Founder · M · S5
    - A co-branded "first 60 days" kit for new agents.
    - Done when: agreement signed, first batch onboarded.
    - Done:

- [ ] **3.5 Meta ads test in 3 cities** · Marketing · M · S10
    - Best-performing Reels as ads, broker interests. Small budget; stop anything
      that does not produce set-up brokers within 2 weeks.
    - Done when: test finished, cost per set-up broker recorded.
    - Done:

- [ ] **3.6 Google Ads test (only if the landing page converts)** · Marketing · M · S10
    - "property dealer app", "real estate CRM India". Skip with a written reason if
      landing conversion is not proven.
    - Done when: test finished, or skipped with a reason.
    - Done:

- [ ] **3.7 Pitch the founder story to the press** · Founder · M · S6.5
    - YourStory, Inc42, ProptechBuzz, local business papers. Real numbers only.
    - Done when: 10 pitches sent, coverage logged.
    - Done:

- [ ] **3.8 One-day launch moment (optional)** · Founder · S · S11
    - Product Hunt and/or Show HN (with a no-signup demo). No upvote rings.
    - Done when: done, or skipped with a reason.
    - Done:

- [ ] **3.9 GCC English test** · Marketing · M · S10
    - Needs: 1.21. English SEO pages and LinkedIn posts aimed at Dubai brokers.
    - Done when: 4 weeks run, signups counted.
    - Done:

- [ ] **3.10 Hire or contract a community lead** · Founder · M · S10
    - Ideally a former broker who speaks Hindi. Owns the WhatsApp Community, live
      sessions and onboarding calls.
    - Done when: the person has started.
    - Done:

- [ ] **3.11 Public broker profiles (if approved in 0.3)** · Dev + Backend · L · S8
    - Consent and discovery policy first (`docs/SEO.md`, point 2), then turn on
      `FEATURE_PUBLIC_PROFILE_URL`.
    - Done when: live with the policy, or marked "not approved".
    - Done:

**Gate 3 (all ticked to start Phase 4):**

- [ ] 400 active brokers a week (0.15 report)
- [ ] If the budget (0.3 item 4) includes paid channels: at least one paid
      channel under the cost limit set in 3.1. If the budget is ₹0: tick with "no
      paid budget" and the best organic channel named

---

## Phase 4. Own the category (Sep to Dec 2027)

Goal: 5,000 signups, 1,200 active a week, first screen for our 40 target
queries in India, top 3 on Play for "property dealer CRM" (STRATEGY S2, S9).

- [ ] **4.1 "State of the independent broker" report** · Founder + Marketing · L · S10
    - Honest, consented survey of our community; aggregated results only. Pitch to
      press and associations.
    - Done when: published, coverage logged.
    - Done:

- [ ] **4.2 First in-person Ogently broker meet** · Founder · M · S10
    - Done when: held in the strongest city.
    - Done:

- [ ] **4.3 Global English push** · Marketing · L · S10
    - Only in markets where time zone and currency behaviour are verified (1.21).
    - Done when: markets chosen and the first campaign run.
    - Done:

- [ ] **4.4 Audit the 40 target queries** · Marketing · S · S2
    - Check Google India results for each query in `KEYWORDS.md`; record position.
    - Done when: table updated with positions.
    - Done:

- [ ] **4.5 Audit Play rank** · Marketing · S · S2
    - Rank for "property dealer CRM", "broker app", "real estate CRM" on Play India.
    - Done when: ranks recorded.
    - Done:

- [ ] **4.6 Prepare Phase 2 messaging privately** · Founder + Marketing · M · S10
    - Owner-side messaging drafted, not published, until Phase 2 starts
      (`docs/PHASES.md`).
    - Done when: the draft exists and nothing is public.
    - Done:

- [ ] **4.7 Year review and 2028 roadmap** · Founder · M
    - What worked, what didn't, real numbers against targets. Write the 2028
      roadmap in the same format as this file.
    - Done when: written and linked here.
    - Done:

**Gate 4 (year complete):**

- [ ] 4.4 and 4.5 audits recorded, so next year starts from real positions
- [ ] 2028 roadmap written (4.7)

---

## Every week and every month (from Phase 1 on)

These are not ticked once. Log each run in the table below.

| Routine          | When                      | Who                      | What                                                                                                                     |
| ---------------- | ------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Growth review    | Every Monday, 30 min      | Founder                  | 0.15 report: active brokers, signups by source, set-up rate; call 3 stalled brokers; start one experiment, stop one (S9) |
| Content shoot    | Once a week               | Marketing                | 4 Reels + 3 Shorts (S7.4)                                                                                                |
| Live session     | Once a week               | Founder / community lead | 30 min in the WhatsApp Community (S7.6)                                                                                  |
| AI answers check | First Monday of the month | Marketing                | Same 6 prompts as 0.18; update `AI-ANSWERS.md`                                                                           |
| Page review      | Monthly                   | Marketing                | Pages 60+ days old with no impressions: improve or merge (S6.4)                                                          |
| Review asks      | Ongoing                   | Founder                  | Ask happy brokers one to one after a good moment; never offer rewards for ratings                                        |

### Routine log

| Date | Routine | Notes / numbers |
| ---- | ------- | --------------- |
|      |         |                 |

---

## Never do (check before any campaign)

Full list with rules and sources: `STRATEGY.md` S11.

- Say "free CRM", "free plan", "#1", "best", or invent users, reviews, logos or "places left".
- Promise owner accounts, the marketplace, WhatsApp automation, AI, team accounts or lead generation.
- Cold call or message people who did not agree to hear from us, from any number; send bulk SMS or bulk WhatsApp; use scraped RERA or portal lists for outreach.
- Ask a broker for their login or OTP.
- Add people to groups without consent; link-drop in Facebook groups.
- Buy, fake or reward reviews anywhere.
- Build templated city pages with no real local content.
- Run unlabelled creator deals.
- Link to web checkout from inside the Play app.
