# Closed Test Checklist — 12 testers × 14 days (Play production access)

Personal Play Console accounts must run a closed test with **at least 12 testers opted in for 14 continuous days** before applying for production access.

## Before upload
- [ ] Deploy PWA to public HTTPS host; verify manifest + service worker + privacy.html live
- [ ] Generate AAB (PWABuilder.com → Android → package `com.jilalielattari.kdpbookstudio`) OR Bubblewrap locally with JDK 17 + Android SDK
- [ ] **Keystore:** PWABuilder generates signing key — download `signing.keystore` + passwords file, back up in 2 places (never share, never commit to git). Losing it = cannot update the app.
- [ ] Host `/.well-known/assetlinks.json` on the PWA domain with the signing cert SHA-256 (PWABuilder provides it) so the TWA opens full-screen without browser bar
- [ ] Play Console: create app, complete store listing (STORE_LISTING.md), upload icon/feature/screenshots
- [ ] Data safety form: **No data collected, no data shared** (true for this offline version)
- [ ] Content rating questionnaire, target audience 18+ (business tool), ads = No

## Closed test
- [ ] Create closed testing track, upload AAB, add tester emails (Google accounts) — recruit 15–18 real testers so ≥12 stay opted in
- [ ] Send opt-in link; confirm 12+ show as opted in
- [ ] Keep test running **14 continuous days**; push at least one small update + collect feedback (Play requires engagement evidence)
- [ ] Ask testers to actually open/use the app a few times; reply to feedback in Console
- [ ] Day 15+: apply for production access, answer questions honestly (how testers were recruited, feedback received, changes made)

## Production
- [ ] After approval: promote to production, staged rollout 20% → 100%
- [ ] Never buy testers/installs/reviews — account closure risk. Real people only.
