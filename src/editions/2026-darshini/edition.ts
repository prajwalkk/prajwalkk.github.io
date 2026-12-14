// The 2026 edition: a Bangalore darshini, the small stand-and-eat tiffin place.
// Everything that changes when the yearly theme changes lives in this folder:
// fonts.css, tokens.css (palette and scales), edition.css (decoration), code-theme.mjs (code colours) and this file (flavour text).
import './fonts.css';
import './tokens.css';
import './edition.css';

export const edition = {
  year: 2026,
  name: 'Darshini',
  summary: 'Red oxide, sign-painter gold, the printed bill, a tiled floor',
  // Fetched early, so the first paint already has them
  preload: ['/fonts/inter-latin.woff2', '/fonts/unbounded-latin.woff2'],
  themeColor: { light: '#7A2215', dark: '#4A160D' },

  // Kitchen names sit under the plain section names. Plain names always lead.
  kitchen: {
    'system-design': { name: 'The Batter', why: "what goes in before anything gets fried" },
    'tech-escapades': { name: 'Deep Fried', why: 'things go into hot oil; some come out crisp' },
    gaming: { name: 'Extra Chutney', why: "not the main dish, but you’d miss it" },
    life: { name: 'Horlicks', why: "I don’t drink coffee" },
  } as Record<string, { name: string; why: string }>,

  // A post’s `status` in its front matter. The long label always travels with the kitchen word.
  status: {
    batter: { label: 'Batter (rough notes)', done: 0, project: 'Prototype' },
    frying: { label: 'Frying (still in progress)', done: 50, project: 'In progress' },
    crisp: { label: 'Crisp (finished)', done: 100, project: 'Shipped' },
  },

  // The reading ring in a post’s outline
  ring: (pct: number) => (pct >= 100 ? 'Crisp. All done' : `${pct}% fried`),
  billTitle: 'Vadey Loop',

  notFound: {
    title: 'Page not found',
    text: 'You’ve found the hole in the vadey. This page doesn’t exist, or it has moved.',
  },

  // A short note on the About page explaining this year’s look
  aboutNote: [
    "Vadey (ವಡೆ) was my nickname growing up. It’s Kannada for vada, the crisp savoury doughnut you get at a Bangalore darshini, the small stand-and-eat tiffin place. This year the site borrows that room: the deep red-oxide floors, the brass lettering on the menu board, the printed bill. Crisp outside, nerdy inside.",
    "If you’ve never been to one, you’ll just see a warm, tidy tech blog. That’s fine too.",
  ],
};

export type StatusKey = keyof typeof edition.status;
