// scripts/generate_audio.js
//
// Pre-generates all known narration phrases as .mp3 files into
// public/assets/audio/ and writes src/utils/audioMap.js.
//
// Usage: npm run generate-audio
// Requires: VITE_ELEVENLABS_API_KEY in .env.local

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Load .env.local ────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const [key, ...vals] = line.split('=');
    if (key && !process.env[key.trim()]) {
      process.env[key.trim()] = vals.join('=').trim();
    }
  }
}
loadEnv();

const API_KEY = process.env.VITE_ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('❌  VITE_ELEVENLABS_API_KEY not set in .env.local');
  process.exit(1);
}

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const VOICE_MODEL = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');
const MAP_PATH  = path.join(__dirname, '..', 'src', 'utils', 'audioMap.js');

const VOICE_SETTINGS = {
  statement:     { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
  question:      { stability: 0.55, similarity_boost: 0.75, style: 0.50 },
  encouragement: { stability: 0.50, similarity_boost: 0.85, style: 0.60 },
  emphasis:      { stability: 0.75, similarity_boost: 0.90, style: 0.20 },
  thinking:      { stability: 0.70, similarity_boost: 0.78, style: 0.40 },
  celebration:   { stability: 0.45, similarity_boost: 0.85, style: 0.80 },
  instruction:   { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
};

// ── Phrases to pre-generate ────────────────────────────────────────────────
// Every string here must exactly match the text passed to playNarration()
// in src/utils/narration.js, so audioMap.js lookups succeed at runtime.
// Generated from the segments actually fired by the app — keep this in
// sync whenever narration.js changes.
const phrases = [
  // WONDER — narrated text is built from each WONDER_QUESTIONS entry
  { text: "Hmm, I wonder! If a whole page of tally marks is hard to compare at a glance, what could turn it into something you can read in one second?", style: 'encouragement' },
  { text: "A bar graph turns numbers into heights — the taller the bar, the bigger the number!", style: 'thinking' },
  { text: "Hmm, I wonder! Why does each square on a bar graph sometimes stand for 1, and other times stand for 5, 10, or even 100?", style: 'encouragement' },
  { text: "That's called the scale — always check it first, or you might read the graph completely wrong!", style: 'thinking' },
  { text: "Hmm, I wonder! If the Apples bar is twice as tall as the Oranges bar, what does that tell you without counting a single square?", style: 'encouragement' },
  { text: "A taller bar always means a bigger number — you can compare bars just by looking at their height!", style: 'thinking' },
  { text: "Hmm, I wonder! A table and a bar graph can show the exact same data — so why use one over the other?", style: 'encouragement' },
  { text: "Tables are great for reading an exact number; bar graphs are great for comparing at a glance!", style: 'thinking' },
  { text: "Hmm, I wonder! If you know the total of two bars and the value of one of them, can you work out the other without counting?", style: 'encouragement' },
  { text: "Yes! Subtract the known bar from the total — data handling and arithmetic work together!", style: 'thinking' },
  // STORY — Maya's Class Survey
  { text: 'Maya asked everyone in Class 4A which fruit they liked best for the school canteen order. She has a messy page full of tally marks and scribbles. "There are so many marks — I can\'t tell which fruit is the class favourite just by looking!"', style: 'statement' },
  { text: 'Ben counts every tally mark carefully and writes the totals into a neat table: Apples, Bananas, Oranges, Grapes — each with a number beside it. "Now it\'s organised," says Ben, "but I still have to read every number one by one to see which fruit is the favourite."', style: 'statement' },
  { text: 'Tally the Owl swoops in with a grid. "Watch this! I\'ll draw one bar for each fruit — the taller the bar, the more votes it got. And look at the side: each square stands for 5 votes, so we can read any bar just by counting squares!"', style: 'statement' },
  { text: "Maya and Ben read the finished bar graph together: Apples towers over every other bar, Bananas come a close second, and they can now tell exactly how many more Apples were chosen than Oranges. The canteen order is decided in seconds flat!", style: 'celebration' },
  // SIMULATE — 4 Stations
  { text: "Station One — Data Detective! Reveal clues about process and scan the graph to solve data cases!", style: 'instruction' },
  { text: "Station Two — Scale Balance! Add weights to tilt the scale and discover how category differences change bar heights on the graph!", style: 'instruction' },
  { text: "Station Three — Scale Inspector! Move the scanner reticle up and down the graph axis to inspect exact scale ticks and midpoints!", style: 'instruction' },
  { text: "Station Four — Build the Bar! Pick the scale step and build each bar to match the target table!", style: 'instruction' },
  // PLAY — Boss Battle
  { text: "The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Data Master trophy!", style: 'emphasis' },
  { text: "You defeated the boss! The Golden Data Trophy is yours!", style: 'celebration' },
  // INTRO
  { text: "Welcome to Data Quest! Let's learn to read, compare, and build bar graphs like a master!", style: 'encouragement' },
  // REFLECT
  { text: "Let's see how far you've come on your Grade 4 data handling journey!", style: 'statement' },
];


// ── Helpers ───────────────────────────────────────────────────────────────
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 55);
}

// ── CLI args ──────────────────────────────────────────────────────────────
// node scripts/generate_audio.js --index 4
// node scripts/generate_audio.js --text "Hello there!" --style celebration
// node scripts/generate_audio.js --list                (show all phrases + indices)
function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--index') out.index = parseInt(args[++i], 10);
    if (args[i] === '--text') out.text = args[++i];
    if (args[i] === '--style') out.style = args[++i];
    if (args[i] === '--list') out.list = true;
  }
  return out;
}

async function generateAudio(text, style) {
  const settings = VOICE_SETTINGS[style] ?? VOICE_SETTINGS.statement;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
      body: JSON.stringify({ text, model_id: VOICE_MODEL, voice_settings: settings }),
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs error ${res.status}: ${await res.text()}`);
  const buf = await res.arrayBuffer();
  return Buffer.from(buf);
}

// ── Main ──────────────────────────────────────────────────────────────────
(async () => {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const { index, text: cliText, style: cliStyle, list } = parseArgs();

  if (list) {
    phrases.forEach((p, i) => console.log(`[${i}] (${p.style}) ${p.text.slice(0, 70)}…`));
    return;
  }

  if (cliText) {
    const style = cliStyle || 'statement';
    const filename = `audio_${slugify(cliText)}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating single statement (${style}): "${cliText.slice(0, 60)}…"`);
    const buf = await generateAudio(cliText, style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    return;
  }

  if (Number.isInteger(index)) {
    const phrase = phrases[index];
    if (!phrase) {
      console.error(`❌  No phrase at index ${index}. Run with --list to see valid indices.`);
      return;
    }
    const filename = `audio_${slugify(phrase.text)}_${index}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating [${index}] ${phrase.style}: "${phrase.text.slice(0, 60)}…"`);
    const buf = await generateAudio(phrase.text, phrase.style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    console.log(`ℹ️   This single run does NOT rewrite audioMap.js — run without flags to regenerate the full map.`);
    return;
  }

  // No flags: full batch generation
  const audioMapEntries = [];
  let generated = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const filename = `audio_${slugify(text)}_${i}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const assetPath = `assets/audio/${filename}`;

    audioMapEntries.push([text, assetPath]);

    if (fs.existsSync(filePath)) {
      console.log(`⏭  Skipping (exists): ${filename}`);
      continue;
    }

    try {
      process.stdout.write(`🎙  Generating [${i + 1}/${phrases.length}] ${style}: "${text.slice(0, 48)}…" `);
      const buf = await generateAudio(text, style);
      fs.writeFileSync(filePath, buf);
      console.log(`✓ ${filename}`);
      generated++;
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`\n❌  Failed: ${err.message}`);
    }
  }

  const mapContent = `// src/utils/audioMap.js
// AUTO-GENERATED by scripts/generate_audio.js — do not edit by hand.
// Run \`npm run generate-audio\` to regenerate.

export const audioMap = {
${audioMapEntries.map(([text, p]) => `  ${JSON.stringify(text)}: ${JSON.stringify(p)},`).join('\n')}
};
`;
  fs.writeFileSync(MAP_PATH, mapContent);

  console.log(`\n✅  Done. Generated ${generated} new files. audioMap.js updated (${audioMapEntries.length} entries).`);
})();
