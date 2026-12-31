# KDP Book Studio — Play Store package

Standalone offline PWA (Arabic RTL): niche list + opportunity scoring, keyword planner (7 backend keywords), compound book outline with cover/page prompts + royalty estimate, promo scripts (no music), projects saved on-device.

**Honest limits:** no live Amazon competitor research and no AI cover generation in this version — those need a server/API + keys and running costs. Scores are estimates, not official Amazon data.

## Remaining steps (need Jilali / parent browser)
1. Deploy this folder to a public HTTPS host (GitHub Pages repo like Fariqak, or Cloudflare Pages). This subagent environment had no GitHub/Cloudflare auth, so deployment was not done here.
2. Go to pwabuilder.com, enter the deployed URL → Android package → package id `com.jilalielattari.kdpbookstudio` → download AAB + signing keystore. **Back up keystore + passwords in 2 places; never share/commit.**
3. Put PWABuilder's `assetlinks.json` at `/.well-known/assetlinks.json` on the host and redeploy.
4. Play Console closed test per CLOSED_TEST_CHECKLIST.md (12 testers × 14 days). Do not submit to production before that.

Local verification done: JS syntax OK, index/manifest/privacy/icon all HTTP 200 locally.
