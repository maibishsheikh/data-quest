// src/utils/narration.js
//
// Semantic helper functions wrap narration text with an ElevenLabs
// "style" tag. Every string here matches the on-screen text in UI components.
// Placeholder narration scripts — regenerate with your API key later.

export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });
export const encourage = (text) => ({ text, style: 'encouragement' });

export {
  VOICE_SETTINGS,
  VOICE_ID,
  VOICE_MODEL,
} from '../config/audio.config.js';

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Welcome to Data Quest! Let's learn to read, compare, and build bar graphs like a master!")];
}

// ─── WONDER ──────────────────────────────────────────────────────────────
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${wonder.question}`),
    think(wonder.subtext),
  ];
}

// ─── STORY — "Maya's Class Survey" ─────────────────────────────────────────
export const storyNarrations = {
  classSurvey: [
    say('Maya asked everyone in Class 4A which fruit they liked best for the school canteen order. She has a messy page full of tally marks and scribbles. "There are so many marks — I can\'t tell which fruit is the class favourite just by looking!"'),
    say('Ben counts every tally mark carefully and writes the totals into a neat table: Apples, Bananas, Oranges, Grapes — each with a number beside it. "Now it\'s organised," says Ben, "but I still have to read every number one by one to see which fruit is the favourite."'),
    say('Tally the Owl swoops in with a grid. "Watch this! I\'ll draw one bar for each fruit — the taller the bar, the more votes it got. And look at the side: each square stands for 5 votes, so we can read any bar just by counting squares!"'),
    celebrate("Maya and Ben read the finished bar graph together: Apples towers over every other bar, Bananas come a close second, and they can now tell exactly how many more Apples were chosen than Oranges. The canteen order is decided in seconds flat!"),
  ],
};

// ─── SIMULATE ────────────────────────────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [instruct("Station One — Data Detective! Reveal clues about process and scan the graph to solve data cases!")],
  [instruct("Station Two — Scale Balance! Add weights to tilt the scale and discover how category differences change bar heights on the graph!")],
  [instruct("Station Three — Scale Inspector! Move the scanner reticle up and down the graph axis to inspect exact scale ticks and midpoints!")],
  [instruct("Station Four — Build the Bar! Pick the scale step and build each bar to match the target table!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

export function simFeedback(correct) {
  if (correct) return [celebrate("Amazing! You completed this station perfectly!")];
  return [encourage("Not quite! Try adjusting your answer and try again.")];
}

// ─── PLAY / PRACTICE ─────────────────────────────────────────────────────
export function playQuestionNarration(questionText) {
  return [ask(questionText)];
}

export const CORRECT_NARRATIONS = [
  cheer("Excellent! You've got it! 🎉"),
  cheer("Brilliant job! Keep going! 🚀"),
  cheer("That's exactly right! Well done! 🌟"),
  cheer("Superb! You know your data handling!"),
  cheer("Perfect! You are a bar graph star!"),
];

export function playCorrectNarration(streak) {
  const msg = CORRECT_NARRATIONS[Math.floor(Math.random() * CORRECT_NARRATIONS.length)];
  if (streak >= 5) {
    return [
      msg,
      celebrate("Fantastic streak! Keep going!"),
    ];
  }
  return [msg];
}

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Check the scale ticks first. 💡"),
  think("Almost! Count the grid squares carefully. 📐"),
];

export function playWrongNarration() {
  return [WRONG_NARRATIONS[Math.floor(Math.random() * WRONG_NARRATIONS.length)]];
}

export function playHint1Narration() {
  return [think("Hint: Look at the scale on the side of the bar graph. What does each line represent?")];
}

export function playHint2Narration() {
  return [think("Hint: Count the grid squares from the bottom to the top of the bar. Each square represents a fixed number.")];
}

export function districtCompleteNarration() {
  return [celebrate("Excellent work! You completed this world!")];
}

export function districtUnlockNarration() {
  return [celebrate("You unlocked a new world! Well done!")];
}

export function bossBattleNarration() {
  return [emphasize('The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Data Master trophy!')];
}

export function bossWinNarration() {
  return [celebrate('You defeated the boss! The Golden Data Trophy is yours!')];
}

// ─── REFLECT ────────────────────────────────────────────────────────────
export function reflectIntroNarration() {
  return [say("Let's see how far you've come on your Grade 4 data handling journey!")];
}

export function reflectNarration() {
  return [ask("How confident do you feel about reading and comparing bar graphs?")];
}

export function reflectCompleteNarration() {
  return [
    celebrate("Congratulations! You have mastered data handling with bar graphs!"),
    celebrate("You are now a Data Master! Great work today!"),
  ];
}

// ── Per-question narration helper ──────────────────────────────────────
export function questionNarration(question) {
  return [ask(question.questionText)];
}
