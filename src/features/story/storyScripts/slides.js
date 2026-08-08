// src/features/story/storyScripts/slides.js
//
// All 4 story slides for "Maya's Class Survey".
// No artwork has been supplied yet — StoryPhase renders a placeholder
// frame per slide until real PNGs are dropped into src/assets/story/
// (1.png – 4.png). See that folder's README.md for the exact image size.

export const STORY_SLIDES = [
  {
    title: "Maya's Class Survey 🍎",
    text: 'Maya asked everyone in Class 4A which fruit they liked best for the school canteen order. She has a messy page full of tally marks and scribbles. "There are so many marks — I can\'t tell which fruit is the class favourite just by looking!"',
    highlight: '🤔  How can Maya turn this messy list into something easy to compare at a glance?',
    answer: null,
    narrationIdx: 0,
  },
  {
    title: 'Ben Builds a Table 📋',
    text: 'Ben counts every tally mark carefully and writes the totals into a neat table: Apples, Bananas, Oranges, Grapes — each with a number beside it. "Now it\'s organised," says Ben, "but I still have to read every number one by one to see which fruit is the favourite."',
    highlight: '📋  A table organises the data — but comparing many numbers still takes time.',
    answer: null,
    narrationIdx: 1,
  },
  {
    title: 'Tally the Owl Draws a Bar Graph 🦉',
    text: 'Tally the Owl swoops in with a grid. "Watch this! I\'ll draw one bar for each fruit — the taller the bar, the more votes it got. And look at the side: each square stands for 5 votes, so we can read any bar just by counting squares!"',
    highlight: '📊  A bar graph turns numbers into heights you can compare in one glance — as long as you check the scale first!',
    answer: null,
    narrationIdx: 2,
  },
  {
    title: 'The Canteen Order is Set! 🎉',
    text: "Maya and Ben read the finished bar graph together: Apples towers over every other bar, Bananas come a close second, and they can now tell exactly how many more Apples were chosen than Oranges. The canteen order is decided in seconds flat!",
    highlight: '🍎  With a bar graph and its scale, reading, comparing, and adding up data becomes quick and clear!',
    answer: null,
    narrationIdx: 3,
  },
];
