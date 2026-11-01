# CLAUDE.md – Zuzana Vlastníková (zuzik) website

Personal site of Zuzana "Zuzi" Vlastníková: physiotherapist (FN Bulovka, gynaecology & obstetrics) and
personal trainer, Prague. Premium, warm and friendly, but clearly clinical expertise: pregnancy & post-natal,
after cancer treatment, back/joint pain, after surgery, strength.

Built Nov 2026 on Alture's Astro marketing-site stack (skill `astro-marketing-site`, closest reference
`C:\Data\Dev\adv-website`). The first static one-pager is kept in `reference/old-site/` for content/brand reference.

## Stack
- Astro 7, `output: 'static'` + `@astrojs/node` standalone. Only `/api/inquiry` runs on the server.
- CS at `/`, EN at `/en/`. One template (`src/templates/Home.astro`), texts in `src/i18n/*.json` (`{cs, en}`,
  missing keys fall back to CS via `pick()`). Headings mark the accent word with `*stars*` (`parts()`).
- Fonts: `@fontsource-variable/newsreader` (display, opsz + italic) and `@fontsource-variable/manrope`.
- No CMS; content is edited in code.

## Structure
- `src/components/home/NN-*.astro` – sections, each with its own `<style is:global>` (prefix `zz-`).
- `src/components/Atmosphere.astro` + `src/scripts/atmosphere.ts` – the background: drifting glows, motifs
  scattered down the page (scroll parallax), paper grain, and the **thread** (a line down the margins that
  swoops across between `[data-section]`s, drawn with scroll; rebuilt on resize).
- `src/components/ui/` – Heading (line reveal + swash underline), Photo (placeholder frame; pass `src` for a
  real photo), Motif (seed / petal / blade from the first site), CareIcon (5 line icons), Arrow, Kicker.
- `src/data/inquiry.ts` – the questionnaire: situations, their questions, shared tail. **Ids are stable**
  (server validation + stored data); labels can change. `src/scripts/inquiry.ts` renders it,
  `src/pages/api/inquiry.ts` validates, stores (`data/submissions/YYYY-MM.jsonl`, pruned after
  RETENTION_DAYS) and mails Zuzka in Czech via SMTP (Gmail app password, see `.env.example`).
- Cards in "S čím pomůžu" carry `data-start="<situation>"` and open the questionnaire preselected.
- `src/scripts/site.ts` – reveals (`[data-reveal]`, `[data-lines]`, `[data-inview]` → `.is-in`), header
  hide/show, drawer, off-screen pausing of `[data-loop]`.

## Decisions (Honza, Nov 1 2026)
- Keep colours, fonts and general style of the first site; layout free. Content rewritten for the new
  positioning – all new copy is listed in docs/STATUS.md for Zuzka's approval.
- Questionnaire goes to Gmail (plain mail). Health data: explicit consent checkbox, minimum questions.
- Photos: real ones where they exist (hero/About cut-outs via Magnific, workshop photos with the clients'
  consent), placeholders describing the shot elsewhere. Raw originals stay local (repo is public, see
  .gitignore). Reviews: lorem ipsum for now.
- Booking: later ("something simple"); for now every CTA leads to the questionnaire.
- Local only for now; Honza connects Hostinger after a solid first version. Site is `noindex` until then.

## Gotchas
- `[data-reveal]` owns `transition`; site.ts removes the attribute after the reveal.
- Non-scaling strokes break `pathLength` dashes: the heading swash reveals with `clip-path` instead.
- Mobile single-column grids use `minmax(0, 1fr)` (the qualification tabs otherwise widen the page).
- Full-page Playwright shots show the fixed atmosphere only in the first viewport: a capture artefact.
- Port 4400 is usually taken by the ADV site; use 4417 here. In Git Bash prefix commands that take URL
  paths with `MSYS_NO_PATHCONV=1`.

## Verify
Preferred: the `verify-loop` skill (profile `astro-site`) with `docs/CHECKLIST.md` (Honza's notes, add every
note given twice); rounds land in `review/` (git-ignored), last summary in `review/SUMMARY.md`. By hand:
1. `npm run build`, `npm run check:format`
2. `PORT=4417 node dist/server/entry.mjs`
3. `MSYS_NO_PATHCONV=1 node tools/shoot.mjs http://127.0.0.1:4417 /,/en/` (shots/ at 1440 + 390, console
   errors, overflow), `node tools/overflow.mjs`, `node tools/flow.mjs [base] [width] [situation]` (questionnaire
   end to end, answers any step, checks the 18+/consent/channel gates), `node tools/midscroll.mjs` (sticky + thread mid-scroll).
4. POST the API: valid, invalid, honeypot, no consent (only the valid one may be stored).
