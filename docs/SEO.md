# SEO architecture and launch runbook

Ogently uses the Next.js 16.2.6 App Router. The landing page introduces the real estate CRM to brokers worldwide. Property links are intended for people who receive them directly. The official production domain remains a launch input.

## Audit and route policy

| Route                                                                                         | Purpose                                                              | Search policy                                                                                                                |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                                                           | Public broker CRM landing page                                       | Indexable only on the authorized production HTTPS host                                                                       |
| `/terms`, `/privacy`                                                                          | Public terms of use and privacy policy                               | Indexable only on the authorized production HTTPS host                                                                       |
| `/property/[id]`                                                                              | Anonymous, directly shared property detail                           | Always noindex. Server-rendered detail and production social previews. Missing, removed, or inaccessible listings return 404 |
| `/login`, `/register`, `/forgot-password`, `/verify-pending`, `/owner-unavailable`, `/auth/*` | Account entry, onboarding, and verification                          | Always noindex                                                                                                               |
| `/broker/*`, `/owner/*`                                                                       | Authenticated portals, including all nested CRM and inventory routes | Always noindex. Existing portal guards and backend authorization apply                                                       |
| `/design-system/*`                                                                            | Internal component demonstrations, accessible without a session      | Always noindex                                                                                                               |
| Unknown paths, API paths, and redirects                                                       | Operational responses                                                | Excluded from publication                                                                                                    |
| `/robots.txt`, `/sitemap.xml`, `/social-card`, framework assets                               | Crawler instructions and resources                                   | Sitemap available only on authorized production. Resources remain fetchable                                                  |

The baseline landing response had a brand-only title and global robots metadata. It lacked a description, canonical, social tags, JSON-LD, and the main heading in initial HTML. The rendered landing page contained three social placeholders implemented as dead links. Shared properties fetched data after hydration and returned a 200 shell even when unavailable. There was no sitemap, robots.txt route, HTTP indexing header, or production publication gate. The project already used `next/font`, `next/image`, responsive image sizes, and optimized image formats.

The homepage now renders its existing heading and copy on the server, uses a main landmark, and defers the desktop hero video until the responsive poster loads. Mobile and reduced-motion visitors use the poster. The landing links no longer prefetch auth pages. The root only renders Test Lab on enabled builds. The existing monospace font loads when used instead of taking a global preload slot. Signed-in visitors still redirect once their browser session is restored. The temporary social icons remain visual placeholders until official profiles are available.

The shared-property route uses the anonymous backend endpoint once per render for content and metadata. It bypasses persistent caching so access changes take effect on the next request. The public view redacts contact and CRM fields before passing listing data to client components. Transient backend failures show a retry action. Database changes and backend access control belong to the separate API repository.

## Environment variables

Keep the existing `NEXT_PUBLIC_SITE_URL` convention. Set both build and runtime variables consistently. The client-facing URL and brand are compiled with Next.js, so changes require a fresh build. Keep the indexing opt-in scoped to the official production deployment.

| Variable               | Safe development or staging example                                        | Authorized production               |
| ---------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `APP_ENV`              | `local`, `staging`, or `preview`                                           | `production`                        |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` locally, or the actual protected deployment origin | The exact official HTTPS origin     |
| `SEO_PRODUCTION_URL`   | Unset                                                                      | The same official HTTPS origin      |
| `SEO_ALLOW_INDEXING`   | `false` or unset                                                           | `true` only after explicit approval |
| `NEXT_PUBLIC_APP_NAME` | Unset to use the configured name, Ogently                                  | Unset to use the configured name    |

Current and official production URLs must agree. An HTTPS DNS origin can end with a slash. Ports, credentials, paths, queries, fragments, preview hostnames, and known temporary hosting domains fail validation. Next must also run in production mode. Vercel environment signals and Netlify deploy context veto publication when present with any value other than `production`. Mock API mode also vetoes publication.

Remove any override that still contains the old placeholder name before the next build.

The Next.js server checks the HTTP `Host` and the ingress-provided `X-Forwarded-Proto` on every discovery request. Configure the trusted ingress to overwrite that protocol header and preserve the public Host. Keep the origin server behind that ingress. Configure HTTP-to-HTTPS and owned host aliases to redirect directly to the official HTTPS origin at the edge. Preview and staging hostnames should retain their own access protection.

| Effective state                                                                     | HTML robots directive on the landing page | HTTP indexing header                 | robots.txt                                                           | Sitemap                 |
| ----------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------ | -------------------------------------------------------------------- | ----------------------- |
| Local, staging, preview, invalid configuration, disabled opt-in, or mismatched host | `noindex, nofollow`                       | `noindex, nofollow`                  | Crawl allowed so the directive is visible, with no sitemap reference | 404                     |
| Authorized production on the exact HTTPS host                                       | `index, follow`                           | No noindex header on published pages | Crawl allowed, `/api/` disallowed, official sitemap advertised       | 200 with canonical URLs |

Use hosting-level authentication for staging and preview deployments. If a protected deployment is publicly accessible, preserve the crawlable noindex response. Keep the previous deployment protected independently until the updated application is deployed with authorization.

## Metadata, structured data, and sitemaps

- [Public page catalog](lib/seo/public-pages.ts) records the title, description, and URL for each approved search page. [Metadata helpers](lib/seo/metadata.ts) generate branded titles, the production canonical, and Open Graph and Twitter tags through the native Metadata API. The root layout and JSON-LD declare `en`. Open Graph omits its optional regional locale. The home canonical ignores campaign query strings. There are no translated public routes, so hreflang is omitted.
- [Social card](app/social-card/route.tsx) serves a 1200 × 630 PNG using the existing logo mark, brand colours, and approved runtime name. Shared properties use listing-specific titles and descriptions with that image as their fallback.
- [Homepage JSON-LD](components/seo/home-structured-data.tsx) uses the installed `next-seo` package. The graph links an Organization, the WebSite, its WebPage, a free SoftwareApplication, and an FAQPage, each with a stable canonical identifier. The FAQPage repeats the visible questions word for word from `features/marketing/home/faq-data.ts`, which the FAQ section also renders. No rating, review or user count is declared. They carry no fabricated business details or rich-result claims. The branded name is stripped of markup delimiters before serialization. Protected environments emit no graph.
- [Proxy](proxy.ts) supplies the response header and denies non-production sitemap requests. [Next config](next.config.ts) supplies a build-time noindex backstop for protected builds and host aliases, including static resources outside Proxy. Next can issue redirects before those headers run. Their destinations remain protected. Use the ingress if headers are required on the redirects themselves. [Robots](app/robots.ts) and [sitemap](app/sitemap.ts) use native metadata routes, gated at request time. The current sitemap contains the homepage. Rebuild the production artifact after changing the publication settings.
- Share URLs, account flows, previews, private pages, errors, aliases, redirects, and query variants stay out of the sitemap. Entries have no synthetic timestamps, priorities, or frequencies. Production leaves account and CRM HTML crawlable, so crawlers can read their noindex responses. CSS, JavaScript and images remain fetchable.
- Account, portal, and design-system screens use descriptive browser tab titles. Set the plain screen name with the native Metadata API and let the root layout add the Ogently suffix. A filter or sort on the same screen keeps its title. Private detail titles describe the task without including client names or addresses.

## Maintenance and growth

1. Give each new search page distinct, factual title and description copy and an existing on-page heading. Approve the route in the catalog and use the shared metadata helper, then verify its canonical 200 response and internal links.
2. Before publishing any dynamic listing or directory family, define an explicit discovery consent policy and an API feed of canonical, active records. Reuse the same record eligibility for metadata, rendering, and the sitemap. Exclude private and withdrawn records and validate persisted modification dates against substantive content changes.
3. Split sitemaps before the 50,000-URL or 50 MB uncompressed limits. Use Next.js `generateSitemaps` for shards and put an index at the stable advertised path, with the same environment gate on the index and every shard. Add reciprocal hreflang annotations only if equivalent translated pages are launched.
4. Add only factual, applicable schema. Use Google Search documentation for supported results and Schema.org for vocabulary. Server rendering and crawlable content also support AI-assisted search discovery. There is no separate experimental discovery endpoint.
5. Use field data at the mobile 75th percentile to track LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1. Lighthouse is a lab tool. Its TBT is a diagnostic for main-thread blocking, and INP requires real interactions. Compare build-to-build lab runs on matching hardware and settings.

## Verification procedure

- Run `npm run build`, `npm run typecheck`, `npm run lint` and `npm test`. Stop the Next dev server before building because this repository includes both generated dev and build route types in TypeScript.
- In local staging and preview, check every anonymous route for `X-Robots-Tag: noindex, nofollow`. Check the homepage HTML for the robots tag and heading, a 200 robots.txt without Sitemap, and a 404 sitemap. Repeat with indexing permission unset or malformed and with a mismatched origin.
- Simulate production only on a loopback listener with the four production variables set in the test process. Use a local reverse proxy or HTTP test headers to present the simulated official Host and HTTPS protocol. Check the published response, campaign-query canonical, valid XML, social image dimensions, stable JSON-LD IDs, and a 200 response for each sitemap entry. Repeat on a preview host with the production variables to prove host isolation.
- Check known, unknown, revoked, and failing shared-property responses using the anonymous API or a local fixture. Confirm a legitimate share can be viewed without authentication, shares always carry noindex, and protected routes never enter the sitemap.
- Use browser inspections with JavaScript enabled and disabled and run Lighthouse mobile and desktop on a production build. Open the signup and login links as a guest and verify portal guards without sending credentials. Review console errors and responsive overflow.

## Validation results

- A loopback staging run checked 77 App Router page entries. Staging, preview, missing configuration, and invalid configuration served noindex on the simulated official host. The staging homepage served noindex in both HTML and HTTP, robots.txt remained crawlable without a sitemap reference, and the sitemap returned 404. No hosted URL was used for this validation.
- Fixture checks verified anonymous property content in the initial HTML, INR and USD formatting, and exclusion of private fields. Missing, draft, unavailable, and access-denied listings returned 404. The upstream failure fixture returned 500. The shared social card returned a 1200 × 630 PNG.
- The browser verified the landing page at 390 px and 1440 px with no horizontal overflow. The mobile poster and desktop video appeared at their intended breakpoints. The login and broker signup links worked, and the broker dashboard redirected the guest to sign in. The baseline HTML lacked the main heading and description. The new HTML contains both.
- Seven focused SEO tests passed. The production metadata object and next-seo graph passed local assertions. Next's native serializer produced a production robots payload with the expected sitemap reference and well-formed sitemap XML containing one absolute official URL. The command execution policy rejected starting a server with indexing enabled, including on loopback. The authorized-production HTTP response and published-page Lighthouse SEO score remain unverified.
- The production build, TypeScript, and ESLint for changed files passed. The full ESLint run reported 12 errors outside the SEO changes. The default test run reported 677 passes and four failures. A full rerun with two test workers reported 678 passes and three failures. All three reproduced on the baseline checkout in accessibility, CSS loading, and broker workflow tests.

### Before and after Lighthouse

Lighthouse 13.7 ran against the baseline and original SEO implementation over loopback before the Ogently branding update. The two production builds used the same Chrome and device presets and kept their noindex directives enabled.

| Preset  | SEO     | Performance | LCP               | TBT             | CLS   | Server response time |
| ------- | ------- | ----------- | ----------------- | --------------- | ----- | -------------------- |
| Mobile  | 50 → 63 | 81 → 99     | 1.371 s → 1.370 s | 754 ms → 118 ms | 0 → 0 | 11 ms → 14 ms        |
| Desktop | 50 → 63 | 87 → 100    | 0.382 s → 0.337 s | 296 ms → 25 ms  | 0 → 0 | 6 ms → 13 ms         |

The baseline failed the description and crawlability checks. The updated build failed only crawlability, as intended for staging. Lab LCP and CLS met the thresholds in these runs. Field INP remains unmeasured, and the loopback server response times exclude deployment and network latency. Both versions made an existing Iconify request.

## Production launch checklist

1. Obtain explicit launch and indexing authorization. Confirm Ogently's official hostname and verify domain ownership and DNS, certificate validity, HTTPS termination, and one-hop HTTP and owned-alias redirects. Check signup availability, currencies, and scheduling time zones in the intended markets. Several scheduling views currently use `Asia/Kolkata`.
2. Set the production variables listed above and rebuild. Keep `SEO_ALLOW_INDEXING=false` until authorization, then set it to `true` for the official production deployment and deploy the rebuilt artifact.
3. Confirm staging and all preview aliases still require platform authentication or serve crawlable noindex responses. On the production host check `/`, representative restricted routes, `/robots.txt`, `/sitemap.xml` and `/social-card` from outside the network. Verify production noindex is lifted only for the catalog, the sitemap lists canonical HTTPS URLs, and those URLs return 200.
4. Verify the domain in Google Search Console and Bing Webmaster Tools. Inspect the canonical homepage and submit only the official sitemap after launch authorization. Validate public structured data with the Schema Markup Validator and check feature eligibility in Google Rich Results Test.
5. Run PageSpeed Insights on the production HTTPS homepage and review field Core Web Vitals once available. Monitor crawl errors, indexing status, canonical selections, sitemap processing and mobile performance. To pause indexing, turn the production opt-in off, rebuild, and verify noindex and sitemap availability externally.

If a staging URL is already indexed, check the staging property in Search Console and use the Removals tool for a temporary urgent hide. For durable removal, require authentication, return 404/410 for retired URLs, or keep a publicly accessible noindex response long enough for recrawling. When using noindex for deindexing, keep crawlers able to fetch the response. Remove the affected URLs from all sitemap and internal link sources and verify removal with URL Inspection.

## Implementation files

| Area                                    | Files                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Configuration and request policy        | `lib/seo/policy.ts`, `lib/seo/request.ts`, `lib/seo/public-pages.ts`, `next.config.ts`, `proxy.ts`                                                                                                                                                                                                                                                                                             |
| Discovery routes                        | `app/robots.ts`, `app/sitemap.ts`, `lib/seo/discovery.ts`                                                                                                                                                                                                                                                                                                                                      |
| Homepage and previews                   | `app/layout.tsx`, `app/page.tsx`, `app/social-card/route.tsx`, `lib/seo/metadata.ts`, `components/seo/home-structured-data.tsx`                                                                                                                                                                                                                                                                |
| Homepage rendering and resource loading | `features/marketing/home-entry.tsx`, `features/marketing/home-hero.tsx`, `features/marketing/hero-bg.tsx`, `lib/fonts.ts`                                                                                                                                                                                                                                                                      |
| Shared property                         | `lib/seo/shared-property.ts`, `app/property/[id]/page.tsx`, `app/property/[id]/error.tsx`, `app/property/[id]/not-found.tsx`, `features/properties/public-property/public-property-page.tsx`, `features/properties/property-detail/property-detail-facts.ts`, `features/properties/property-detail/property-detail-layout.tsx`, `features/properties/property-detail/property-price-block.tsx` |
| Tests and runbook                       | `lib/seo/policy.test.ts`, `lib/seo/metadata.test.ts`, `docs/SEO.md`                                                                                                                                                                                                                                                                                                                            |

`app/property/[id]/loading.tsx` was removed so an initial request can return the correct HTTP status before rendering a loading response. The anonymous API has an eight-second timeout, with a retry screen on upstream errors.

## References

- [Next.js Metadata and Open Graph images](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)
- [Next.js sitemap convention](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap)
- [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google site name structured data](https://developers.google.com/search/docs/appearance/site-names)
- [Open Graph protocol](https://ogp.me/)
- [Core Web Vitals](https://web.dev/articles/vitals)
- [next-seo](https://github.com/garmeeh/next-seo)
