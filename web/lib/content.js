// Edit this one file when details change.

// The chat on the second screen. Each message drains the battery, down to 12%.
export const WORRIES = [
  '15 tabs open. All in my brain.',
  "Everyone's levels ahead of me.",
  '500 followers, but who do I call?',
  '"One more reel." Boom, 2 a.m.',
  'Bro, what am I even doing in life?',
  '"I\'m good." (I\'m not.)',
];

// What the boat passes along the dashed line. icon: music, breath, mic, chip or heart.
// "page" and "more" (the button) are for stops that open a page of their own.
export const STOPS = [
  { icon: 'music', title: 'The Beat', text: "Sing, clap, dance, go all out. Zero judging. Everyone's in." },
  { icon: 'breath', title: 'The Pause', text: 'Thousands of us. Phones down. One calm breath, together.' },
  { icon: 'mic', title: 'No Filter', text: 'Stress, love, failure, purpose. Gurudev keeps it straight.' },
  { icon: 'chip', id: 'ai', title: 'AI, but smart', text: 'Global voices on AI and how our gen can lead in using it right.', page: '/ai', more: 'Meet the AI session' },
  { icon: 'heart', title: 'Our promise', text: 'A drug-free life, said out loud by our whole generation.', page: '/promise', more: 'Read the promise' },
];

// Videos. The first one is big. To fill a "Coming soon" place, paste its YouTube link and type its title.
export const VIDEOS = [
  { link: 'https://youtu.be/MzSCQ1s9V-A', title: 'Bringing a revolution in Kashmir' },
  { link: '', title: 'Coming soon' },
  { link: '', title: 'Coming soon' },
  { link: '', title: 'Coming soon' },
];

// The question doors. light: true is for a pale door that needs dark words.
export const QUESTIONS = [
  { q: "What's it cost?", a: "Zero. Totally free.", color: "#c4126f" },
  { q: "Who can come?", a: "You, if you're 18 to 35. And your crew.", color: "#4a1085" },
  { q: "Is this a religious thing?", a: "Nope. All beliefs are welcome, and so is none.", color: "#0b6b80" },
  { q: "I've never meditated.", a: "All good. If you can breathe, you're set.", color: "#ffd22e", light: true },
  { q: "Will it be boring?", a: "There's music. Thousands of you. You tell us.", color: "#b8420c" },
  { q: "Can I come solo?", a: "Yep. You won't feel solo for long.", color: "#0b6b80" },
  { q: "What about attendance?", a: "Sort it with duty leave or permission.", color: "#ffd22e", light: true },
  { q: "Outfit?", a: "Your choice. Anything comfortable.", color: "#c4126f" },
  { q: "Can I register my friends?", a: "Yes. Finish your own sign-up, then tap \"Register another person\". Each person needs their own entry.", color: "#b8420c" },
  { q: "What happens to my details?", a: "The organisers use them to contact you about Vibes 2.0.", color: "#4a1085" },
];
