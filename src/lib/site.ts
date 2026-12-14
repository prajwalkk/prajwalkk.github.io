// Facts about the site that don't change with the yearly edition.
export const site = {
  name: 'prajwalkk',
  blog: 'Vadey Loop',
  url: 'https://prajwalkk.github.io',
  author: 'Prajwal',
  locale: 'en-GB',
  description: 'Prajwal (prajwalkk) keeps AI models answering fast on Amazon SageMaker. Portfolio, resume and Vadey Loop, a blog about systems, side quests, games and life.',
  blogDescription: 'Vadey Loop: fairly technical posts about system design, tech escapades and games, plus travel, memories and some yapping.',
  hero: 'Prajwal. I keep AI models answering fast, in far too many regions.',
  subline: 'Linux, distributed systems, and too many regions. Also games.',
  googleVerification: '4bM3KGd7dbcbYmEpS5eC_MB3lZZldzUoJ91u6nAW6Lg',
  goatcounter: 'prajwalkk',
  giscus: { repo: 'prajwalkk/prajwalkk.github.io', repoId: 'MDEwOlJlcG9zaXRvcnkzMjg3NzAxODM=', category: 'Announcements', categoryId: 'DIC_kwDOE5iih84DNVad' },
  // No email on the site, on purpose
  social: [
    { name: 'x', label: 'Twitter', url: 'https://x.com/prajwalkk95' },
    { name: 'github', label: 'GitHub', url: 'https://github.com/prajwalkk' },
    { name: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/prajwalkkammardi/' },
  ],
  nav: [
    { label: 'Work', href: '/work/' },
    { label: 'Resume', href: '/resume/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'About', href: '/about/' },
  ],
};

// Blog sections, in menu order. Kitchen names come from the edition.
export const sections = [
  { slug: 'system-design', title: 'System design', about: 'Systems I find interesting, explained my way. This is my take, not a textbook.' },
  { slug: 'tech-escapades', title: 'Tech escapades', about: 'Experiments, breakages and fixes.' },
  { slug: 'gaming', title: 'Gaming', about: 'Games, and the fun on the side.' },
  { slug: 'life', title: 'Life', about: 'Travel, memories and some plain yapping.' },
] as const;

export type SectionSlug = (typeof sections)[number]['slug'];
export const sectionOf = (slug: string) => sections.find((s) => s.slug === slug);
