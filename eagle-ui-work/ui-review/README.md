# ui-review

Every UI change (a page, a component, a mark, a palette) is looked at before Tyler is asked about it, on both screens he uses.

- **Inputs:** the URL of the change (local preview, PR preview or live) and the live page it replaces, side by side.
- **Outputs:** screenshots at desktop 1440x900 and phone 412x915 (the 571 Pixel 11 Pro viewport, DPR 3) saved to
  `/home/chief-of-staff/evidence/<topic>/` with names `<page>-desktop.png`, `<page>-571.png`; then one card
  (`cards post --owner travis`, up to 3 voice-answerable options, recommended first) only when the change needs his pick.
- **Tools:** Playwright Chromium (headless) for screenshots; the fleet's `fleet-pr-visual-check` / `fleet-live-visual-check` timers
  on nova for every PR and live page (catalog `public-sites`); on-device check on the 571 over adb when the change is in the Android app.
- **Checks before the card:** brand-lint passes (no gold, no local colours), no horizontal scroll at 412 px, text contrast AA,
  marks legible at 16 px.
- **Done-check:** both screenshots exist for the change and the card id is noted on the issue.
