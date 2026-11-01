# Zuzana Vlastníková – web

Fyzioterapeutka a osobní trenérka, Praha. Astro (static pages + one Node endpoint for the questionnaire).

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # dist/
PORT=4417 npm start  # serve the build (questionnaire API included)
```

Questionnaire mail: copy `.env.example` to `.env` and fill the Gmail SMTP values (app password). Without
`SMTP_HOST` the answers are only stored in `data/submissions/`.

Docs: `CLAUDE.md` (handover), `docs/BRAND.md` (design), `docs/STATUS.md` (done / new copy / open).

Deploy (later): Hostinger Node.js app linked to GitHub – framework Astro, build `npm run build`, output `dist`,
entry `server/entry.mjs`, Node 22, SMTP env vars. Keep `output: 'static'`.
