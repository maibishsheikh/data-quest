# DataQuest — Data Handling Using Bar Graphs

A gamified, narrated Grade 4 math module teaching how to read, compare, and
build bar graphs — including reading a scale, finding totals and
differences, reading data tables, and checking a table against a graph —
built on the Numberbound five-phase architecture (Wonder → Story → Simulate
→ Play → Reflect). Content is grounded in an internationally-aligned
Grade 4 Data Handling / Statistics curriculum.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build       # production build → dist/
npm run preview     # preview the production build locally
```

## What's in this module

- **Wonder** — 5 curiosity-hook questions about reading and comparing bar
  graphs, one shown per visit.
- **Story** — "Maya's Class Survey," a 4-slide narrated story where Maya and
  Ben turn a messy page of tally marks into a table, and then Tally the Owl
  shows them how a bar graph with a scale makes comparing instant. No final
  artwork exists yet — 4 placeholder images ship in `src/assets/story/` at
  the exact recommended size (see that folder's README) so the app builds
  and runs immediately; swap them for real art any time using the same file
  names.
- **Simulate** — three hands-on stations: Data Detective (reveal clues about
  a bar graph, then answer a question), Scale Reader (the standard
  scale-reading procedure — check the scale, count the squares, multiply —
  step by step), Build the Bar (add up every bar on a graph, type in the
  total, then watch your own "Total" bar grow to match).
- **Play** — 100 procedurally generated questions across 10 question types,
  spread over 10 themed worlds (10 questions each), in 4 play modes (Guided,
  Independent, Timed, Boss Battle). Every bar graph is generated from a
  single `genDataSet()` helper with real gridlines drawn at every scale-step,
  so reading a value always means genuinely counting squares — never an
  unfair guess for a young learner.
- **Reflect** — a 5-question recap quiz, a confidence check-in, and a
  summary of key takeaways.

## Question types (10, procedurally generated)

1. Read a value straight off a bar graph
2. Which category had the most / fewest
3. Compare two bars — how many more / fewer
4. Total of two categories, or of the whole graph
5. Read a value from a data table
6. Read the scale itself — what does one square stand for?
7. Two-step word problem combining graph reading with arithmetic
8. True/False comparison statement about a graph
9. Table vs graph consistency check — which row (if any) doesn't match?
10. Mixed review (Boss Battle fuel)

## Audio pipeline

This module uses the same ElevenLabs-only narration pipeline documented in
`audio_generation_pipeline.md` (Alice voice, no browser-TTS fallback). Until
you generate real audio, `src/utils/audioMap.js` is intentionally empty and
narration silently skips — the app works perfectly fine without it.

To generate narration audio:

1. Add `VITE_ELEVENLABS_API_KEY=your_key_here` to a `.env.local` file in the
   project root.
2. Run `npm run generate-audio`. This hits the ElevenLabs API for every
   phrase in `scripts/generate_audio.js`, saves `.mp3` files to
   `public/assets/audio/`, and rewrites `src/utils/audioMap.js`.
3. If you ever edit narration text in `src/utils/narration.js`, update the
   matching entry in `scripts/generate_audio.js`'s `phrases` array, re-run
   the generator, then optionally run `npm run clean-audio` to delete any
   now-orphaned `.mp3` files.

## Project structure

```
src/
  components/        Shared UI: Button, NumberPad, BarChartDiagram,
                      BarPairCompareDiagram, DataTableDiagram, ...
  config/             characters.config.js, worlds.config.js, audio.config.js
  core/
    audio/            useAudio.js — playback hook
    hooks/            useKeyboard.js, useViewport.js
    questions/        questionBank.js (100-question generator), questionFactory.js
  features/
    wonder/  story/  simulate/  play/  reflect/      One folder per phase
  styles/             design-tokens.css, globals.css, themes/
  utils/              audio.js (playback engine), narration.js, audioMap.js
scripts/              generate_audio.js, clean_audio.js
```

## Font sizing

Per module spec, font sizes are enlarged ONLY in the **Simulate** phase and
**Play** phase (games) for visibility — Story, Wonder, Reflect, and Intro
keep the same sizing as the reference module. This is scoped via a
`.phase-frame--{phase}` wrapper class in `App.jsx` and override rules at the
bottom of `src/styles/globals.css` — no other component markup was changed.

## Deployment

Deploys cleanly to Vercel (or any static host) — `vite.config.js` uses
`base: '/'` for a root deploy. Run `npm run build` and upload `dist/`.
