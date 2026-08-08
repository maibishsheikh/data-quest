// src/core/questions/questionBank.js
// Procedural question generator — 100 questions, 10 types, 10 worlds
// DataQuest — Data Handling Using Bar Graphs (Grade 4)
import { BADGES, SCALE_POOL, WORLDS } from '../../config/worlds.config.js';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ── Real-world data contexts matching each of the 10 World cards exactly. ──
const CONTEXTS = [
  // World 0: Fruit Market Stall 🍎
  { title: "Fruits Sold at Mrs Carter's Stall", unit: 'fruits', categories: [
    { name: 'Apples', emoji: '🍎' }, { name: 'Bananas', emoji: '🍌' }, { name: 'Oranges', emoji: '🍊' },
    { name: 'Grapes', emoji: '🍇' }, { name: 'Watermelons', emoji: '🍉' }, { name: 'Strawberries', emoji: '🍓' },
  ] },
  // World 1: Sports Day Survey 🏃
  { title: 'Favourite Sports in Class 4A', unit: 'students', categories: [
    { name: 'Football', emoji: '⚽' }, { name: 'Basketball', emoji: '🏀' }, { name: 'Badminton', emoji: '🏸' },
    { name: 'Swimming', emoji: '🏊' }, { name: 'Tennis', emoji: '🎾' }, { name: 'Table Tennis', emoji: '🏓' },
  ] },
  // World 2: Pet Show 🐾
  { title: 'Pets Owned at the Pet Show', unit: 'pets', categories: [
    { name: 'Dogs', emoji: '🐶' }, { name: 'Cats', emoji: '🐱' }, { name: 'Fish', emoji: '🐟' },
    { name: 'Hamsters', emoji: '🐹' }, { name: 'Rabbits', emoji: '🐰' }, { name: 'Birds', emoji: '🐦' },
  ] },
  // World 3: Ice Cream Truck 🍦
  { title: 'Ice Cream Truck Flavours Sold', unit: 'scoops', categories: [
    { name: 'Vanilla', emoji: '🍦' }, { name: 'Chocolate', emoji: '🍫' }, { name: 'Strawberry', emoji: '🍓' },
    { name: 'Lemon', emoji: '🍋' }, { name: 'Caramel', emoji: '🍮' }, { name: 'Mango', emoji: '🥭' },
  ] },
  // World 4: School Bus Depot 🚌
  { title: 'School Bus Depot Travel Survey', unit: 'students', categories: [
    { name: 'School Bus', emoji: '🚌' }, { name: 'Car', emoji: '🚗' }, { name: 'Bicycle', emoji: '🚲' },
    { name: 'Walking', emoji: '🚶' }, { name: 'Train', emoji: '🚆' }, { name: 'Van', emoji: '🚐' },
  ] },
  // World 5: Weather Station 🌦️
  { title: 'Weather Station Recorded Days', unit: 'days', categories: [
    { name: 'Sunny', emoji: '☀️' }, { name: 'Rainy', emoji: '🌧️' }, { name: 'Cloudy', emoji: '☁️' },
    { name: 'Windy', emoji: '🌬️' }, { name: 'Hazy', emoji: '🌫️' }, { name: 'Stormy', emoji: '⛈️' },
  ] },
  // World 6: Library Reading Challenge 📚
  { title: 'Library Challenge Books Read', unit: 'books', categories: [
    { name: 'Adventure', emoji: '🗺️' }, { name: 'Science', emoji: '🔬' }, { name: 'Comics', emoji: '🦸' },
    { name: 'Mystery', emoji: '🕵️' }, { name: 'Fantasy', emoji: '🧙' }, { name: 'History', emoji: '📜' },
  ] },
  // World 7: Science Fair Data Booth 🔬
  { title: 'Science Fair Project Votes', unit: 'votes', categories: [
    { name: 'Volcanoes', emoji: '🌋' }, { name: 'Solar System', emoji: '🚀' }, { name: 'Robotics', emoji: '🤖' },
    { name: 'Plant Growth', emoji: '🌱' }, { name: 'Magnetism', emoji: '🧲' }, { name: 'Chemistry', emoji: '⚗️' },
  ] },
  // World 8: Newsroom Data Desk 📰
  { title: 'Newsroom Articles Published', unit: 'articles', categories: [
    { name: 'Sports', emoji: '🏅' }, { name: 'Technology', emoji: '💻' }, { name: 'Nature', emoji: '🌿' },
    { name: 'Arts', emoji: '🎨' }, { name: 'Science', emoji: '🔬' }, { name: 'World News', emoji: '🌍' },
  ] },
  // World 9: Data Handling HQ 🏰
  { title: 'Data HQ Quest Badges Earned', unit: 'badges', categories: [
    { name: 'Chart Captain', emoji: '📊' }, { name: 'Scale Sleuth', emoji: '🔍' }, { name: 'Table Titan', emoji: '📋' },
    { name: 'Star Explorer', emoji: '⭐' }, { name: 'Graph Guru', emoji: '📈' }, { name: 'Master Mind', emoji: '🧠' },
  ] },
];

const COUNT_POOL = { 1: 4, 2: 5, 3: 6 };

function contextForWorld(worldId) {
  if (worldId !== undefined && worldId !== null && worldId >= 0 && worldId < CONTEXTS.length) {
    return CONTEXTS[worldId];
  }
  return pick(CONTEXTS);
}

// ── genDataSet(diff, worldId) — the single source of truth for every
// bar-graph / table dataset. Values are always distinct multiples of the
// chosen scale, so bars render cleanly on gridlines and "highest/lowest"
// is never ambiguous. Scale and category count both scale up with
// difficulty. worldId (when given) ties the dataset's theme to the world
// card the question belongs to. ──
function genDataSet(diff, worldId) {
  const scale = pick(SCALE_POOL[diff]);
  const count = COUNT_POOL[diff];
  const context = contextForWorld(worldId);
  const cats = shuffleArray(context.categories).slice(0, count);
  const multiples = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, count);
  const data = cats.map((c, i) => ({ label: c.name, emoji: c.emoji, value: multiples[i] * scale }));
  return { context: context.title, unit: context.unit, scale, data };
}

function buildNumericDistractors(correct, scale) {
  const half = Math.max(1, Math.round(scale / 2));
  const deltas = [scale, -scale, scale * 2, -scale * 2, half, -half];
  const candidates = new Set();
  for (const d of deltas) {
    const v = correct + d;
    if (v > 0 && v !== correct) candidates.add(v);
  }
  return shuffleArray([...candidates]).slice(0, 3);
}

// Q1: Read a single value straight off the bar graph
function genQ1(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const target = pick(ds.data);
  const correctAnswer = target.value;
  const distractors = buildNumericDistractors(correctAnswer, ds.scale);
  return {
    id, type: 'readValue', world: worldId, difficulty: diff,
    chartData: ds.data, scale: ds.scale, contextTitle: ds.context, missingSlot: 'value',
    questionText: `Look at the bar graph "${ds.context}". How many ${target.label} are there?`,
    visual: 'barChart',
    hint1: `Each square on the graph stands for ${ds.scale}. Count the squares up to the top of the ${target.label} bar.`,
    hint2: `The ${target.label} bar reaches ${correctAnswer}.`,
    explanation: `The ${target.label} bar reaches ${correctAnswer} on the scale.`,
    options: shuffleArray([correctAnswer, ...distractors]),
    correctAnswer,
  };
}

// Q2: Which category had the most / fewest
function genQ2(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const sorted = [...ds.data].sort((a, b) => b.value - a.value);
  const wantHighest = Math.random() > 0.5;
  const target = wantHighest ? sorted[0] : sorted[sorted.length - 1];
  const correctAnswer = target.label;
  const distractors = shuffleArray(ds.data.filter((d) => d.label !== target.label)).slice(0, 2).map((d) => d.label);
  return {
    id, type: 'highestLowest', world: worldId, difficulty: diff,
    chartData: ds.data, scale: ds.scale, contextTitle: ds.context, missingSlot: 'category',
    questionText: `Look at the bar graph "${ds.context}". Which had the ${wantHighest ? 'most' : 'fewest'} ${ds.unit}?`,
    visual: 'barChart',
    hint1: wantHighest ? 'Look for the tallest bar.' : 'Look for the shortest bar.',
    hint2: `${target.label} has the ${wantHighest ? 'most' : 'fewest'} ${ds.unit}.`,
    explanation: `${target.label} had the ${wantHighest ? 'most' : 'fewest'} ${ds.unit}, with ${target.value}.`,
    options: shuffleArray([correctAnswer, ...distractors]),
    correctAnswer,
  };
}

// Q3: Compare two bars — how many more/fewer
function genQ3(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const [a, b] = shuffleArray(ds.data).slice(0, 2);
  const bigger = a.value >= b.value ? a : b;
  const smaller = a.value >= b.value ? b : a;
  const correctAnswer = bigger.value - smaller.value;
  const distractors = buildNumericDistractors(correctAnswer, ds.scale);
  return {
    id, type: 'compareDifference', world: worldId, difficulty: diff,
    barA: a, barB: b, scale: ds.scale, contextTitle: ds.context, missingSlot: 'difference',
    questionText: `Look at "${ds.context}". How many more ${bigger.label} than ${smaller.label} are there?`,
    visual: 'barPair',
    hint1: 'Find the difference between the two bars — count the squares between their tops.',
    hint2: `${bigger.label} = ${bigger.value}, ${smaller.label} = ${smaller.value}.`,
    explanation: `${bigger.value} \u2212 ${smaller.value} = ${correctAnswer}.`,
    options: shuffleArray([correctAnswer, ...distractors]),
    correctAnswer,
  };
}

// Q4: Total of two categories, or of the whole graph
function genQ4(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const wantAll = diff !== 1 && Math.random() > 0.5;
  let targets, correctAnswer, questionText;
  if (wantAll) {
    targets = ds.data;
    correctAnswer = ds.data.reduce((s, d) => s + d.value, 0);
    questionText = `Look at the bar graph "${ds.context}". What is the total number of ${ds.unit}?`;
  } else {
    targets = shuffleArray(ds.data).slice(0, 2);
    correctAnswer = targets[0].value + targets[1].value;
    questionText = `Look at "${ds.context}". How many ${targets[0].label} and ${targets[1].label} are there altogether?`;
  }
  const distractors = buildNumericDistractors(correctAnswer, ds.scale);
  return {
    id, type: 'totalCategories', world: worldId, difficulty: diff,
    chartData: ds.data, scale: ds.scale, contextTitle: ds.context, missingSlot: 'total',
    questionText, visual: 'barChart',
    hint1: 'Add up the values of the bars you need.',
    hint2: targets.map((t) => `${t.label} = ${t.value}`).join(', '),
    explanation: `${targets.map((t) => t.value).join(' + ')} = ${correctAnswer}.`,
    options: shuffleArray([correctAnswer, ...distractors]),
    correctAnswer,
  };
}

// Q5: Read a value from a data table instead of a graph
function genQ5(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const target = pick(ds.data);
  const correctAnswer = target.value;
  const distractors = buildNumericDistractors(correctAnswer, ds.scale);
  const tableRows = ds.data.map((d) => ({ ...d, displayValue: d.value }));
  return {
    id, type: 'tableRead', world: worldId, difficulty: diff,
    tableRows, unit: ds.unit, contextTitle: ds.context, missingSlot: 'value',
    questionText: `Look at the table "${ds.context}". How many ${target.label} are there?`,
    visual: 'dataTable',
    hint1: `Find ${target.label} in the table and read the number next to it.`,
    hint2: `${target.label} = ${correctAnswer}.`,
    explanation: `The table shows ${target.label}: ${correctAnswer}.`,
    options: shuffleArray([correctAnswer, ...distractors]),
    correctAnswer,
  };
}

// Q6: Read the scale itself — what does one square stand for?
function genQ6(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const correctAnswer = ds.scale;
  const distractors = shuffleArray([2, 5, 10, 20, 25, 50, 100].filter((s) => s !== ds.scale)).slice(0, 3);
  return {
    id, type: 'scaleUnit', world: worldId, difficulty: diff,
    chartData: ds.data, scale: ds.scale, contextTitle: ds.context, missingSlot: 'scale',
    questionText: `Look at the bar graph "${ds.context}". Each square on the scale stands for how many ${ds.unit}?`,
    visual: 'barChart',
    hint1: 'Look at the numbers along the side of the graph — how much do they go up by each time?',
    hint2: `The numbers go up in steps of ${correctAnswer}.`,
    explanation: `Each square represents ${correctAnswer} ${ds.unit}.`,
    options: shuffleArray([correctAnswer, ...distractors]),
    correctAnswer,
  };
}

// Q7: Two-step word problem combining graph reading with arithmetic
function genQ7(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const [a, b, c] = shuffleArray(ds.data).slice(0, 3);
  const sumAB = a.value + b.value;
  let correctAnswer, questionText, eqStr, hint2;
  if (sumAB > c.value) {
    correctAnswer = sumAB - c.value;
    questionText = `${a.label} and ${b.label} together, then take away ${c.label}. How many is that?`;
    eqStr = `${a.value} + ${b.value} \u2212 ${c.value} = ${correctAnswer}`;
    hint2 = `${a.label} = ${a.value}, ${b.label} = ${b.value}, ${c.label} = ${c.value}.`;
  } else {
    correctAnswer = sumAB;
    questionText = `How many ${a.label} and ${b.label} are there altogether?`;
    eqStr = `${a.value} + ${b.value} = ${correctAnswer}`;
    hint2 = `${a.label} = ${a.value}, ${b.label} = ${b.value}.`;
  }
  const distractors = buildNumericDistractors(correctAnswer, ds.scale);
  return {
    id, type: 'wordProblemTwoStep', world: worldId, difficulty: diff,
    chartData: ds.data, scale: ds.scale, contextTitle: ds.context, missingSlot: 'total',
    questionText: `Look at the bar graph "${ds.context}". ${questionText}`,
    visual: 'barChart',
    hint1: 'Work it out one step at a time: find each value first, then combine them.',
    hint2,
    explanation: `${eqStr}.`,
    options: shuffleArray([correctAnswer, ...distractors]),
    correctAnswer,
  };
}

// Q8: True / False comparison statement
function genQ8(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const [a, b] = shuffleArray(ds.data).slice(0, 2);
  const claimMore = Math.random() > 0.5 ? a : b;
  const other = claimMore === a ? b : a;
  const statementTrue = claimMore.value > other.value;
  return {
    id, type: 'trueFalseCheck', world: worldId, difficulty: diff,
    chartData: ds.data, scale: ds.scale, contextTitle: ds.context, missingSlot: 'none',
    questionText: `Look at the bar graph "${ds.context}". True or False: There are more ${claimMore.label} than ${other.label}.`,
    visual: 'barChart',
    hint1: 'Compare the heights of the two bars.',
    hint2: `${claimMore.label} = ${claimMore.value}, ${other.label} = ${other.value}.`,
    explanation: `${claimMore.label} (${claimMore.value}) ${statementTrue ? 'is more than' : 'is not more than'} ${other.label} (${other.value}), so the statement is ${statementTrue ? 'True' : 'False'}.`,
    options: ['True', 'False'],
    correctAnswer: statementTrue ? 'True' : 'False',
  };
}

// Q9: Table vs graph consistency check — which row (if any) doesn't match?
function genQ9(id, diff, worldId) {
  const ds = genDataSet(diff, worldId);
  const rows = ds.data.map((d) => ({ ...d, displayValue: d.value }));
  const introduceError = Math.random() > 0.35;
  let correctAnswer = 'All values match';
  let trueValue = null, fakeValue = null;
  if (introduceError) {
    const idx = randInt(0, rows.length - 1);
    trueValue = rows[idx].value;
    const delta = pick([ds.scale, -ds.scale, ds.scale * 2]);
    fakeValue = trueValue + delta > 0 ? trueValue + delta : trueValue + ds.scale;
    rows[idx] = { ...rows[idx], displayValue: fakeValue };
    correctAnswer = rows[idx].label;
  }
  const otherLabels = shuffleArray(ds.data.map((d) => d.label).filter((l) => l !== correctAnswer)).slice(0, 2);
  const options = shuffleArray([...new Set([correctAnswer, ...otherLabels, 'All values match'])]);
  return {
    id, type: 'tableGraphConsistency', world: worldId, difficulty: diff,
    chartData: ds.data, tableRows: rows, scale: ds.scale, unit: ds.unit, contextTitle: ds.context, missingSlot: 'mismatch',
    questionText: `Compare the bar graph and the table for "${ds.context}". Which row does NOT match the graph?`,
    visual: 'barChart', secondaryVisual: 'dataTable',
    hint1: 'Check each row in the table against its matching bar in the graph.',
    hint2: introduceError ? `Look closely at ${correctAnswer}.` : 'Check every row carefully — they might all be correct!',
    explanation: introduceError
      ? `The graph shows ${correctAnswer} = ${trueValue}, but the table says ${fakeValue} — that row does not match.`
      : 'Every row in the table matches its bar on the graph, so all values match.',
    options,
    correctAnswer,
  };
}

// Q10: Mixed review — combines formats at higher difficulty, fuels Boss Battle
function genQ10(id, diff, worldId) {
  const roll = Math.random();
  let q;
  if (roll < 0.34) q = genQ3(id, 3, worldId);
  else if (roll < 0.67) q = genQ7(id, 3, worldId);
  else q = genQ9(id, 3, worldId);
  return { ...q, type: 'mixedReviewBoss', difficulty: diff, questionText: `Boss Challenge: ${q.questionText}` };
}

const DISTRIBUTION = [
  ['readValue',             genQ1,  [5, 3, 2]],
  ['highestLowest',         genQ2,  [4, 4, 2]],
  ['compareDifference',     genQ3,  [3, 4, 3]],
  ['totalCategories',       genQ4,  [3, 4, 3]],
  ['tableRead',             genQ5,  [4, 4, 2]],
  ['scaleUnit',             genQ6,  [5, 3, 2]],
  ['wordProblemTwoStep',    genQ7,  [2, 4, 4]],
  ['trueFalseCheck',        genQ8,  [4, 4, 2]],
  ['tableGraphConsistency', genQ9,  [3, 4, 3]],
  ['mixedReviewBoss',       genQ10, [2, 3, 5]],
];

export function generateSessionQuestions() {
  const worldCount = WORLDS.length; // 10
  let all = [];
  let counter = 1;
  for (const [type, genFn, [e, m, h]] of DISTRIBUTION) {
    // e+m+h always totals worldCount (10), so every world gets exactly one
    // question of this type — its difficulty drawn from the same overall
    // easy/medium/hard mix as before, just distributed one-per-world
    // instead of chunked after the fact.
    const diffs = shuffleArray([
      ...Array(e).fill(1),
      ...Array(m).fill(2),
      ...Array(h).fill(3),
    ]);
    for (let w = 0; w < worldCount; w++) {
      all.push(genFn(`${type}_${counter++}`, diffs[w] ?? 2, w));
    }
  }
  return shuffleArray(all);
}

export const BADGE_TESTS = {
  first_bar:         (s) => s.totalScore > 0,
  hot_streak:        (s) => s.maxStreak >= 5,
  chart_reader_star: (s) => s.simulateDone,
  data_master:       (s) => s.totalQuestions > 0 && s.totalScore / s.totalQuestions >= 0.8,
  perfect_read:      (s) => s.worldResults.some(w => w && w.correct === w.total),
  boss_slayer:       (s) => s.bossWon,
  full_journey:      (s) => s.reflectDone,
};

export function checkBadges(sessionState) {
  return BADGES.filter(b => (BADGE_TESTS[b.id] ? BADGE_TESTS[b.id](sessionState) : false));
}

export function scoreAnswer({ isCorrect, isFirstTry, streak }) {
  if (!isCorrect) return { xp: 0, newStreak: 0 };
  let xp = isFirstTry ? 10 : 5;
  const newStreak = streak + 1;
  if (newStreak >= 5 && newStreak % 5 === 0) xp += 5;
  return { xp, newStreak };
}

export function calcStars(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function isWorldUnlocked() {
  return true; // direct phase/world switching is allowed throughout
}

// exported for reuse by Simulate stations (Data Detective, Scale Reader,
// Build the Bar)
export {
  genDataSet, buildNumericDistractors,
  CONTEXTS, COUNT_POOL,
  pick, shuffleArray, randInt,
};
