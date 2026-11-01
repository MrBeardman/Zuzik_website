# Status

## Done (v0.1, Nov 1 2026 – local only)
- Astro rebuild of the one-pager, CS + EN: hero, credentials ribbon, "S čím pomůžu" (5 situations + "not sure"),
  "Proč to funguje" (sticky story), O mně (+ qualifications tabs), Jak to funguje, Balíčky, Reference,
  Dotazník "Kde začínáme?", Kontakt, footer.
- Animated atmosphere (glows, motifs, thread, grain), breathing hero, reveals, mobile drawer.
- Questionnaire: 5 situation flows + shared tail, contact + GDPR consent, result card with suggested package
  and a doctor note; API stores + mails (Gmail SMTP once configured).
- Verified: build, format, 1440 + 390 shots CS/EN, no console errors, no mobile overflow, questionnaire end to
  end, API valid/invalid/honeypot/no-consent.

## Done (v0.2, Nov 1 2026 – verify loop, rounds 1-4)
- Real photos: hero and About use cut-outs of Zuzka (Magnific, HonzaAI project; raw files in
  `reference/photos-raw/`); "Proč to funguje" uses three workshop photos (Feb 2026). **Consent:** the
  workshop was a private event and the clients agreed to be photographed (Honza, Nov 1 2026).
- Questionnaire merged with Zuzka's Tally form (tally.so/r/MekGPM): main goal, gym experience, days,
  preferred contact channel (required), how she heard about Zuzka, and a required "18 or older" checkbox
  (also enforced by the server). The Tally form can be retired once the site is live.
- Motion and finish fixes from the verify loop and Honza's notes: see `docs/CHECKLIST.md` and `review/`.

## New copy – for Zuzka's approval
Everything except the qualifications, prices, contact details and package names is new or rewritten:
- `src/i18n/home.json`: hero, credentials ribbon labels, all of "S čím pomůžu", "Proč to funguje", About texts,
  process steps (step 1 "Krátký dotazník" is new), packages lead, questionnaire intro + 3 points, contact lead.
- `src/i18n/inquiry.json` + `src/data/inquiry.ts`: all questionnaire texts, questions and options.
- `src/i18n/chrome.json`: nav labels, footer claim.
- Claims to double-check with Zuzka: "trénuju ženy od roku 2021" (from Fit ženy 2021–), "Ozvu se do 24 hodin"
  (from the first site), that she trains at both Max Fitness Flora and Fit ženy Uhříněves (packages say Flora).

## Open
- New questionnaire texts (goal, experience, days, channel, source, 18+) need Zuzka's approval.
- **Audience:** the copy still speaks to women (feminine "ty"), as on the first site. Confirm whether men
  (e.g. after cancer treatment or surgery) should be addressed too.
- **Photos:** placeholders describe the intended shot (hero portrait, therapy hands, client at the barbell,
  laughing together, relaxed portrait). Shoot list = the placeholder labels.
- **Reviews:** lorem ipsum, marked as placeholder.
- **Booking:** simple booking for "Konzultace zdarma" later; all CTAs lead to the questionnaire now.
- **Mail:** Gmail app password → `SMTP_*` env vars on Hostinger; `MAIL_TO` defaults to her Gmail.
- **GDPR:** a short privacy page (who, why, how long – RETENTION_DAYS 90) linked from the consent text.
- **Domain:** `site` in astro.config.mjs is a placeholder; remove `noindex` + robots Disallow at launch.
- Is "+ plán tréninku a výživy +1 500 Kč" monthly or one-off? (Shown as on the first site.)
