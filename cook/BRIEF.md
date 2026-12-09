# Brief: Auth form busy — button spinner, no center screen

Target: Stop auth form submits from swapping to a full-page center
busy screen (`AuthBusyState`). Keep the form; show Tailspin via
`Button loading` only. Stack: Next.js / React in broker-new-ui
(`features/auth`).

References: cook/refs/R01.png, R02.png — anti-references (the bad
center "Sending reset link" screen). Good pattern: login/register
already keep the form with `Button loading`.

Bar (UX): form stays visible 10/10 | button pending cue 10/10 |
no content wipe on submit 10/10 | match docs/LOADING.md 10/10.

Calibration offset: none.

Rules: docs/LOADING.md — never replace already-visible content with
a spinner/page wipe; button pending uses `<Button loading>`.
AuthBusyState only for token/OAuth waits with no form (verify-email,
callback, Suspense fallback) — and those must include LoadingSpinner.
No new assets. No push/publish.

Time: hard cap ~1.5h. Started: 2026-12-09 14:33 IST.

Usage: normal session.

Hardware: browser UI.

Deliverable: shipped UI fix in features/auth (forgot first-send,
reset-password, google continue; AuthBusyState spinner for non-form).

Permissions: download no, push no, publish no.

User's words: "no center screen if you want to show loader show
spinner inside the button" / "go ahed and code it and fix this
issue properly"
