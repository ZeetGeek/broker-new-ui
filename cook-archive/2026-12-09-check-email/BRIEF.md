# Brief: Auth check-your-email redesign

Target: Redesign the auth "Check your email" confirmation so it matches other
auth screens and reuses the same app components. Stack: Next.js / React in
broker-new-ui (`features/auth`).

References: cook/refs/R01.png (current before shot). Bar is consistency with
sibling auth pages (login, reset request, verify-pending), not a new look.

Bar (UI-mapped): layout/spacing 9/10 | hierarchy & focal check 9.5/10 |
type/components 9/10 | color tokens 9/10 | motion 8.5/10.

Calibration offset: none yet.

Rules: Stay on docs/DESIGN.md tokens and existing auth primitives
(`AuthFormFrame`, `AuthHeading`, `AuthSuccessCheck`, `Button`). No new asset
packs. No large illustrations. Keep privacy copy and resend cooldown. Extra
bans: purple, glow, slop list. Must include: stronger success check as focal
point (user marked the weak check on R01).

Time: hard cap ~1.5h. Started: 2026-12-09 12:44 IST.

Usage: normal session.

Hardware: browser UI.

Deliverable: shipped UI in features/auth (forgot-password sent + verify-pending
aligned).

Permissions: download no, push no, publish no.

User's words: "redesign this" / "make sure ui looks same like other page and
use same component which we have used throw this app" / "just go ahed"
