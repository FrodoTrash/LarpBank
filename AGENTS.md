# LarpBank: agent guide

A prank "bank app" PWA: a fake balance and history the owner shows friends from an iPhone Home Screen icon.
Plain static files, no build step, deployed by GitHub Pages from `main` (root). Live at `https://frodotrash.github.io/LarpBank/`.
The UI text is in Slovenian.

## Ground rules
- **Own branding only.** Copy the *layout and behaviour* of banking apps, never a real bank's name, logo, colours-as-brand or wording that identifies it. No real IBANs, names or transactions (the owner's screenshots contain real data: don't copy it).
- Keep it a static site: no framework, no bundler, no npm deps at runtime.
- Target: iPhone 16 Pro Max (440×956 pt, Dynamic Island at 14 pt from top), standalone mode from the Home Screen.

## Layout (read only what you need)
| File | What |
|---|---|
| `index.html` | Markup only: splash, login, Face ID overlay shell, dashboard, Plačaj, Možnosti sheet, settings. Script load order at the bottom matters. |
| `css/app.css` | All styles, in sections: base, login, dashboard, Face ID, splash/loading, settings. |
| `js/data.js` | `DEFAULTS`, localStorage (`larpbank_data`), `fmt`/`parseAmt`/`fdate`, `renderBal()` for the dashboard. |
| `js/login.js` | PIN pad. `PIN = "848484"`. |
| `js/settings.js` | Balance/transaction editor (`#settings`), reached via Nastavitve menu (`#prefs`, markup only) → "Prilagodi domačo stran"; `show(id)` switches screens. |
| `js/ads.js` | Dashboard notice stack (swipe to dismiss) and promo carousel (scroll-snap). |
| `js/inbox.js` | Nabiralnik screen. Messages are generated from today's date and the fake IBAN; push notifications come from `D.tx`. |
| `js/pay.js` | Plačaj screen (tiles are decorative), Možnosti bottom sheet, `toast()`. Clones the dashboard nav into every `.navbar[data-clone]`. |
| `js/flow.js` | Launch timeline + Face ID playback + re-lock on resume. Timings come from a screen recording of a real app. |
| `js/app.js` | `VERSION` (shown in Nastavitve), no-zoom/no-select, service-worker auto-update. |
| `sw.js` | Network-first cache. **Add new files to `ASSETS`.** |
| `assets/faceid.svg` | 77 KB SMIL animation (owner-supplied). **Don't read it**; it's fetched and inlined at runtime. Useful window: t=0.2–2.08 s, island pill 254×74 at y=40, centred x=219.5, scaled ×0.48. |
| `assets/splash/*.png` | iOS launch images (regenerate if splash look changes). |
| `fonts/` | Self-hosted Lato 400/700/900 (latin + latin-ext). |
| `tools/test.js` | Smoke test + screenshots. |

All `js/*.js` are classic scripts sharing globals (inline `onclick` handlers call them).

## Workflow
1. Edit, then run `node tools/test.js /tmp/shots` (must print all PASS; Playwright is preinstalled). Look at the screenshots for visual changes.
2. Bump `VERSION` in `js/app.js` so the owner can confirm the update on the phone. Bump `CACHE` in `sw.js` only when `ASSETS` changes.
3. Commit, push to `main`. Pages deploys in ~1 min; the phone picks it up on next open/resume.

## iOS gotchas
- Home Screen apps are resumed, not relaunched: `visibilitychange` drives update checks and the re-lock (only after >30 s away, `LOCK_AFTER` in `js/flow.js`).
- Launch images and the icon are only read when the app is added to the Home Screen: changes need a re-add.
- A web app can't use the real Face ID / Dynamic Island; the overlay is drawn on top of the island.
- Data lives in the standalone app's own storage; deleting the icon wipes it.
