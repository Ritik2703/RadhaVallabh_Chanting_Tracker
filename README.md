# Jaap & Sadhana

Free, private spiritual practice tracker (naam jaap, mala, sadhana checklist, ekadashi, insights).
React + Vite + Supabase, installable as a PWA.

## Run
```
npm install
npm run dev      # local
npm test         # unit tests (pure helpers in src/utils.js, src/panchang.js)
npm run build    # outputs dist/ (Netlify runs this automatically)
```

## Database
Run `docs/supabase-v2.sql` once in the Supabase SQL editor. Supabase Auth: email + password, "Confirm email" off.

## Notes
- `dist/` is not committed. Netlify builds it (`netlify.toml`).
- Ekadashi dates live in `src/panchang.js` and need a yearly update and a manual check against your sampradaya calendar.
- See `docs/HANDOFF.md` for roadmap and project memory.
