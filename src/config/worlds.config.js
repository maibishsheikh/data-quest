// src/config/worlds.config.js
export const WORLDS = [
  { id: 0, name: 'Fruit Market Stall',        emoji: '🍎', accent: '#66bb6a',
    description: 'Read bar graphs of fruit sold at Mrs Carter\u2019s stall',
    dataFocus: 'reading',
    boss: { name: 'Market Boss',    emoji: '🧺', reward: 'Fruit Stand Badge 🍎' } },
  { id: 1, name: 'Sports Day Survey',         emoji: '🏃', accent: '#5c6bc0',
    description: 'Compare favourite sports across the whole school',
    dataFocus: 'comparing',
    boss: { name: 'Coach Boss',     emoji: '🏆', reward: 'Sports Badge 🏃' } },
  { id: 2, name: 'Pet Show',                  emoji: '🐾', accent: '#29b6f6',
    description: 'Find totals and differences in the pet show data',
    dataFocus: 'totals',
    boss: { name: 'Vet Boss',       emoji: '🐕', reward: 'Pet Badge 🐾' } },
  { id: 3, name: 'Ice Cream Truck',           emoji: '🍦', accent: '#ff6f61',
    description: 'Work out what each square on the scale really means',
    dataFocus: 'scale',
    boss: { name: 'Scoop Boss',     emoji: '🍨', reward: 'Ice Cream Badge 🍦' } },
  { id: 4, name: 'School Bus Depot',          emoji: '🚌', accent: '#ffa726',
    description: 'Match data tables to their bar graphs',
    dataFocus: 'tables',
    boss: { name: 'Dispatcher Boss', emoji: '🚦', reward: 'Transport Badge 🚌' } },
  { id: 5, name: 'Weather Station',           emoji: '🌦️', accent: '#ec407a',
    description: 'Check true and false statements about the weather data',
    dataFocus: 'trueFalse',
    boss: { name: 'Storm Boss',     emoji: '⛈️', reward: 'Weather Badge 🌦️' } },
  { id: 6, name: 'Library Reading Challenge', emoji: '📚', accent: '#c0ca33',
    description: 'Solve two-step word problems about books read',
    dataFocus: 'wordProblems',
    boss: { name: 'Librarian Boss', emoji: '📖', reward: 'Reading Badge 📚' } },
  { id: 7, name: 'Science Fair Data Booth',   emoji: '🔬', accent: '#ab47bc',
    description: 'Mixed review of every data handling skill so far',
    dataFocus: 'mixed',
    boss: { name: 'Curator Boss',   emoji: '🧪', reward: 'Science Badge 🔬' } },
  { id: 8, name: 'Newsroom Data Desk',        emoji: '📰', accent: '#283593',
    description: 'Report the news using bar graphs and data tables',
    dataFocus: 'mixed',
    boss: { name: 'Editor Boss',    emoji: '🗞️', reward: 'Newsroom Badge 📰' } },
  { id: 9, name: 'Data Handling HQ',          emoji: '🏰', accent: '#00bcd4',
    description: 'Master every data handling skill at HQ',
    dataFocus: 'mixed',
    boss: { name: 'Data Queen',     emoji: '👑', reward: 'Data Master Badge 👑' } },
];

// ── Play modes (within each world) ──
export const PLAY_MODES = [
  {
    id: 'guided',
    name: 'Guided Practice',
    icon: '🧭',
    desc: '5 questions with hints, no time pressure',
    questionCount: 5,
    hints: true,
    timed: false,
    lives: false,
  },
  {
    id: 'independent',
    name: 'Independent Practice',
    icon: '✍️',
    desc: '10 questions, no hints, full XP',
    questionCount: 10,
    hints: false,
    timed: false,
    lives: false,
  },
  {
    id: 'timed',
    name: 'Timed Challenge',
    icon: '⏱️',
    desc: '8 questions in 60 seconds, bonus XP',
    questionCount: 8,
    hints: false,
    timed: true,
    timeLimit: 60,
    lives: false,
  },
  {
    id: 'boss',
    name: 'Boss Battle',
    icon: '👑',
    desc: '5 questions, 3 lives — defeat the boss!',
    questionCount: 5,
    hints: false,
    timed: false,
    lives: true,
  },
];

// ── Badges ──
export const BADGES = [
  { id: 'first_bar',          name: 'First Bar',          icon: '🏅', desc: 'First correct bar graph answer' },
  { id: 'hot_streak',         name: 'Hot Streak',         icon: '🔥', desc: '5 consecutive correct' },
  { id: 'chart_reader_star',  name: 'Chart Reader Star',  icon: '🥈', desc: 'Completed Simulate' },
  { id: 'data_master',        name: 'Data Master',        icon: '🥇', desc: '80%+ correct overall' },
  { id: 'perfect_read',       name: 'Perfect Read',       icon: '💎', desc: 'A perfect world score' },
  { id: 'boss_slayer',        name: 'Boss Slayer',        icon: '👑', desc: 'Defeated a boss battle' },
  { id: 'full_journey',       name: 'Full Journey',       icon: '🌟', desc: 'Completed every phase' },
];

// ── XP economy ──
export const XP_REWARDS = {
  CORRECT: 10,
  STREAK_BONUS: 15, // on 5+ streak (replaces base)
  STATION_COMPLETE: 20,
  WORLD_COMPLETE: 50,
  BOSS_WIN: 100,
};

// ── Bar-graph scales used across the module, grouped loosely by difficulty ──
export const SCALE_POOL = {
  1: [2, 5, 10],
  2: [10, 20, 25],
  3: [20, 50, 100],
};
