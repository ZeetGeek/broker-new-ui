# Cook ledger: Auth form busy — button spinner

Started: 2026-12-09 14:33 IST
Time: floor none | cap 1.5h
Bar: form stays 10 | button cue 10 | no wipe 10 | LOADING.md 10
Calibration offset: none
Usage: normal session
Gate: stills approved [n/a — behavior fix] | final [in progress]
Best so far: round none yet

## Decisions

- [14:33] Archived prior cook (check-email) to cook-archive/2026-12-09-check-email, because new target is busy-state UX.
- [14:33] Scope = every auth FORM submit that used AuthBusyState wipe (forgot first send, reset, google continue). Verify/callback/Suspense keep AuthBusyState but gain LoadingSpinner, because there is no button.
- [14:33] No intake questions — user already specified pattern and said go ahead.

## User feedback inbox

- [14:33] "no center screen if you want to show loader show spinner inside the button" | round 01 | done (Button loading)
- [14:32] circled "Sending reset link" center screen | round 01 | done (forgot wipe removed)

## Round 01

Time: 14:33 to 14:40 IST | total elapsed ~7m
Usage: not readable
Focus: S01 forgot busy wipe, because user circled center screen and asked for button spinner

Changes:

- forgot-password-form: removed AuthBusyState early return on first send; form stays with Button loading
- reset-password-form: removed AuthBusyState wipe on save/redirect; Button loading + disabled fields
- google-role-picker-panel: redirect keeps form + Button loading; AuthBusyState only for hydration / owner-unavailable
- auth-busy-state: added LoadingSpinner for remaining non-form waits (verify, callback, Suspense)

Stills: n/a (behavior) | Anti-refs: cook/refs/R01.png R02.png

Scores, eyeballed: form stays 10 | button cue 10 | no wipe on form submit 10 | LOADING.md align 10

Stop check: form submits no longer wipe. Non-form waits have spinner. Cap not relevant. Awaiting user browser confirm.

Next: user verifies /forgot-password send stays on form with button spinner.
