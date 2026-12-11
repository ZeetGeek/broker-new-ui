# Shots

## S01 — Forgot password request (anti → fixed)

Camera: desktop / phone viewport of `/forgot-password` after Submit.
Anti (R01/R02): full-page center "Sending reset link" / "This can take
a few seconds." with form gone.
Take: form must stay; primary button shows Tailspin + "Sending reset
link"; then slide to Check your email.

## S02 — Reset password submit

Same rule: no AuthBusyState wipe; button loading through save +
redirect to login.

## S03 — Google role continue

No "All set" center wipe on submit/redirect; button loading while
navigating. Hydration-only waits may still use AuthBusyState + spinner.
