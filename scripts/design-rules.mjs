// The design rules from DESIGN.md as code. Pure functions, so tests can prove each rule works.
// Used by scripts/check-design.mjs (source), scripts/check-site.mjs (built site), the git hook,
// CI and the Claude Code hooks.

// ---- colour ----------------------------------------------------------------
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;
const RGB = /\brgba?\(\s*([^)]*)\)/gi;

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:"'])\/\/.*$/gm, (m, p) => p + ' '.repeat(m.length - p.length));
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

// Neutral black or white with alpha (shadows, scrims, sheens) is allowed anywhere: it carries no hue.
const isNeutralAlpha = (args) => /^\s*(0\s*,?\s*0\s*,?\s*0|255\s*,?\s*255\s*,?\s*255)\s*[/,]/.test(args);

/** Raw colours that should be tokens. Returns [{ line, value }]. */
export function rawColours(text) {
  const src = stripComments(text).replace(/&#x?[0-9a-f]+;/gi, '');
  const out = [];
  for (const m of src.matchAll(HEX)) out.push({ line: lineOf(src, m.index), value: m[0] });
  for (const m of src.matchAll(RGB)) if (!isNeutralAlpha(m[1])) out.push({ line: lineOf(src, m.index), value: m[0] });
  return out;
}

/** px lengths in CSS (rem, em, %, ch and vw only). Returns [{ line, value }]. */
export function pxUnits(text) {
  const src = stripComments(text);
  return [...src.matchAll(/(?<![\w-])-?\d*\.?\d+px\b/g)].filter((m) => !/^-?0+(\.0+)?px$/.test(m[0])).map((m) => ({ line: lineOf(src, m.index), value: m[0] }));
}

export function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length <= 4) h = [...h].map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

/** A cool grey: nearly colourless, leaning blue. "No cool greys anywhere." */
export function isCoolGrey(hex) {
  const [r, g, b] = hexToRgb(hex);
  const chroma = Math.max(r, g, b) - Math.min(r, g, b);
  return chroma > 0 && chroma < 40 && b > r && b >= g - 4;
}

const lum = (hex) => hexToRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Reads an edition's tokens.css into { light: {name: hex}, dark: {name: hex} } (dark inherits light). */
export function parseTokens(css) {
  const block = (sel) => {
    const m = css.match(new RegExp(`${sel.replace(/[[\]]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
    const out = {};
    if (m) for (const d of m[1].matchAll(/--([\w-]+)\s*:\s*(#[0-9a-f]{3,8})/gi)) out[d[1]] = d[2];
    return out;
  };
  const light = block(':root');
  return { light, dark: { ...light, ...block(':root[data-theme=dark]') } };
}

// Pairs that must meet WCAG AA: [foreground, background, minimum]. 4.5 for text, 3 for graphics.
export const CONTRAST_PAIRS = [
  ['content', 'theme', 4.5], ['primary', 'theme', 4.5], ['secondary', 'theme', 4.5], ['accent', 'theme', 4.5],
  ['content', 'entry', 4.5], ['secondary', 'entry', 4.5], ['accent', 'entry', 4.5],
  ['chalk', 'board', 4.5], ['paint', 'board', 4.5], ['chalk-dim', 'board', 4.5],
  ['slip-ink', 'slip', 4.5], ['slip-dim', 'slip', 4.5], ['slip-link', 'slip', 4.5],
  ['code-ink', 'code-block-bg', 4.5], ['code-dim', 'code-block-bg', 4.5],
  ['term-ink', 'term-bg', 4.5], ['term-dim', 'term-bg', 4.5], ['term-link', 'term-bg', 4.5], ['term-placeholder', 'term-bg', 4.5],
  ['primary', 'code-bg', 4.5], ['copy-ink', 'copy-bg', 4.5],
  ['vada', 'theme', 3], ['ring-done', 'theme', 3], ['dot', 'theme', 3], ['ring-ink', 'theme', 3], ['ring-ink', 'entry', 3],
];

export function contrastFailures(tokens) {
  const out = [];
  for (const theme of ['light', 'dark']) {
    const t = tokens[theme];
    for (const [fg, bg, min] of CONTRAST_PAIRS) {
      if (!t[fg] || !t[bg]) { out.push({ theme, fg, bg, ratio: 0, min, missing: true }); continue; }
      const ratio = contrast(t[fg], t[bg]);
      if (ratio < min) out.push({ theme, fg, bg, ratio: Math.round(ratio * 100) / 100, min });
    }
  }
  return out;
}

// ---- type ------------------------------------------------------------------
export const FONTS = ['Unbounded', 'Inter', 'JetBrains Mono', 'Anek'];
const GENERIC = /^(ui-monospace|monospace|sans-serif|serif|system-ui|Consolas|"?Segoe UI"?|inherit)$/i;

/** Font families that aren't the three (plus Anek for Kannada). Returns [{ line, value }]. */
export function badFonts(text) {
  const src = stripComments(text);
  const out = [];
  for (const m of src.matchAll(/font-family\s*:\s*([^;}]+)|--(?:sans|mono|sign)\s*:\s*([^;}]+)/g)) {
    for (const f of (m[1] ?? m[2]).split(',').map((s) => s.trim())) {
      const name = f.replace(/^["']|["']$/g, '');
      if (f.startsWith('var(') || GENERIC.test(f) || FONTS.includes(name)) continue;
      out.push({ line: lineOf(src, m.index), value: name });
    }
  }
  for (const m of src.matchAll(/Atkinson|Anek Latin|anek-latin/g)) out.push({ line: lineOf(src, m.index), value: m[0] });
  return out;
}

// ---- the design system ------------------------------------------------------
// Component styles read tokens only (DESIGN.md §3). The edition folder is where the values live.
export const BREAKPOINTS = ['37.5em', '48em', '64em', '68.75em'];
// The palette's own names. Components use the semantic aliases (--surface-page, --text-body, --link ...).
export const PALETTE = ['theme', 'entry', 'primary', 'content', 'secondary', 'accent', 'border', 'dot', 'slip', 'board', 'board-line', 'paint', 'chalk', 'chalk-dim', 'raw', 'vada', 'code-bg', 'tertiary'];
const MEDIA = /@(?:media|container)([^{]*)\{/g;
const LENGTH = /(?<![\w.#-])-?\d*\.?\d+(?:rem|em|px|ch|ms|s)\b/g;

/** Raw lengths, times and colours, and palette names, in component CSS. Returns [{ line, value }]. */
export function rawValues(text) {
  // Media preludes are checked by badBreakpoints; keep the line numbers
  const src = stripComments(text).replace(MEDIA, (m) => m.replace(/[^\n]/g, ' '));
  const out = [];
  const find = (re, keep = () => true) => { for (const m of src.matchAll(re)) if (keep(m[0])) out.push({ line: lineOf(src, m.index), value: m[0] }); };
  find(LENGTH, (v) => parseFloat(v) !== 0);
  find(HEX);
  find(/\brgba?\(\s*\d[^)]*\)/gi);
  find(new RegExp(`var\\(--(?:${PALETTE.join('|')})(?=[),])`, 'g'));
  return out.sort((a, b) => a.line - b.line);
}

/**
 * Font sizes that are not a type token. `font-size` must be var(--text-*) or inherit, and the `font` shorthand
 * must carry a var(--text-*) size, so no component invents a size and nothing scales with the window.
 * Returns [{ line, value }].
 */
export function badFontSizes(text) {
  const src = stripComments(text);
  const out = [];
  for (const m of src.matchAll(/(?<![\w-])font-size\s*:\s*([^;}]+)/g)) {
    const v = m[1].replace(/!important/i, '').trim();
    if (!/^(var\(--text-[\w-]+\)|inherit)$/.test(v)) out.push({ line: lineOf(src, m.index), value: `font-size:${v}` });
  }
  for (const m of src.matchAll(/(?<![\w-])font\s*:\s*([^;}]+)/g)) {
    const v = m[1].replace(/!important/i, '').trim();
    if (v !== 'inherit' && !/var\(--text-[\w-]+\)/.test(v)) out.push({ line: lineOf(src, m.index), value: `font:${v}` });
  }
  return out;
}

/** Media query widths and heights outside the closed list. Returns [{ line, value }]. */
export function badBreakpoints(text) {
  const src = stripComments(text);
  const out = [];
  for (const m of src.matchAll(MEDIA)) for (const v of m[1].match(LENGTH) ?? []) if (!BREAKPOINTS.includes(v)) out.push({ line: lineOf(src, m.index), value: v });
  return out;
}

// ---- slop tells ------------------------------------------------------------
/**
 * The side-tab card: a rounded, tinted box with an accent down one side. Rules are merged by selector, so
 * it is found when the radius, tint and stripe are in different rules, or come from variables.
 * Returns [{ line, value }] (the selector).
 */
export function sideStripes(css) {
  const src = stripComments(css);
  const boxes = new Map();
  for (const m of src.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls = m[2].split(';').map((d) => d.split(':')).filter((d) => d.length > 1).map(([name, ...v]) => [name.trim().toLowerCase(), v.join(':').replace(/!important/i, '').trim()]);
    for (const selector of m[1].split(';').pop().split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean)) {
      const box = boxes.get(selector) ?? { line: lineOf(src, m.index + m[1].length), decls: [] };
      box.decls.push(...decls);
      boxes.set(selector, box);
    }
  }
  const off = /^(0[a-z%]*|none|transparent|inherit|initial|unset)( (0[a-z%]*|none))*$/i;
  const out = [];
  for (const [selector, { line, decls }] of boxes) {
    const has = (name) => decls.some(([n, v]) => name.test(n) && !off.test(v));
    const stripe = decls.some(([n, v]) => !off.test(v) && (
      /^border-(left|right|inline-start|inline-end)(-width)?$/.test(n)
      // border-width: 0 0 0 .25rem
      || (n === 'border-width' && ((p) => p.length === 4 && p[1] !== p[3])(v.split(/\s+/)))
      // box-shadow: inset .25rem 0 0 colour
      || (n === 'box-shadow' && /(^|,)\s*inset\s+(?!0[a-z]*\s)\S+\s+0[a-z]*(\s+0[a-z]*)?(\s+(?![\d.-])[^,]+)?\s*(,|$)/i.test(v))));
    if (stripe && has(/radius/) && has(/^background(-color|-image)?$/)) out.push({ line, value: selector });
  }
  return out;
}

/** Box drawings typed out in a plain code block: use <Flow>. Folder trees and real output are fine. */
export function asciiDiagrams(markdown) {
  const out = [];
  for (const m of markdown.matchAll(/^(```|~~~)[ \t]*(text|txt|ascii|plaintext)?[ \t]*\n([\s\S]*?)^\1/gm)) {
    if ((m[3].match(/[.'+]-{3,}[.'+]|[┌┐╭╮╔╗]/g) ?? []).length >= 2) out.push({ line: lineOf(markdown, m.index), value: 'box drawing' });
  }
  return out;
}

// ---- writing ---------------------------------------------------------------
// American spellings and their British forms. Words in a quote, code or a name can go in .spelling-allow.
export const AMERICAN = {
  color: 'colour', colors: 'colours', colored: 'coloured', colorful: 'colourful', favorite: 'favourite', favorites: 'favourites',
  flavor: 'flavour', flavors: 'flavours', honor: 'honour', humor: 'humour', labor: 'labour', neighbor: 'neighbour', behavior: 'behaviour', behaviors: 'behaviours',
  center: 'centre', centered: 'centred', theater: 'theatre', meter: 'metre', fiber: 'fibre',
  gray: 'grey', catalog: 'catalogue', dialog: 'dialogue', defense: 'defence', offense: 'offence', license: 'licence (noun) / license (verb)',
  customize: 'customise', customized: 'customised', customizing: 'customising', customization: 'customisation',
  organize: 'organise', organized: 'organised', organizing: 'organising', organization: 'organisation',
  optimize: 'optimise', optimized: 'optimised', optimizing: 'optimising', optimization: 'optimisation',
  realize: 'realise', realized: 'realised', recognize: 'recognise', recognized: 'recognised', apologize: 'apologise',
  analyze: 'analyse', analyzed: 'analysed', analyzing: 'analysing', prioritize: 'prioritise', summarize: 'summarise',
  utilize: 'use', minimize: 'minimise', maximize: 'maximise', standardize: 'standardise', visualize: 'visualise', visualization: 'visualisation',
  canceled: 'cancelled', canceling: 'cancelling', traveled: 'travelled', traveling: 'travelling', modeling: 'modelling', labeled: 'labelled', labeling: 'labelling',
  program: 'programme (except computer programs)', jewelry: 'jewellery', aluminum: 'aluminium', mom: 'mum',
};
// Words that are right in British English too when the context is computing or a quote
const SOFT = new Set(['program', 'dialog', 'mom', 'license', 'meter']);

/** American spellings in plain text. Returns [{ word, british }]. */
export function americanisms(text, allow = new Set()) {
  const out = [];
  for (const m of text.matchAll(/\b[A-Za-z]+\b/g)) {
    const w = m[0].toLowerCase();
    if (!(w in AMERICAN) || SOFT.has(w) || allow.has(w)) continue;
    out.push({ word: m[0], british: AMERICAN[w], index: m.index });
  }
  return out;
}

// ---- privacy and money -----------------------------------------------------
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.(?:com|net|org|io|dev|in|co|me|ai)\b/g;
const MONEY = /\b(adsbygoogle|googlesyndication|doubleclick|affiliate|sponsored by|sponsorship|buymeacoffee|buy me a coffee|ko-fi\.com|patreon\.com|paypal\.me|tip jar|amzn\.to|[?&]tag=[\w-]+-20)\b/gi;

/** Email addresses and mailto: links. "No email address anywhere on the site." */
export function emails(text) {
  return [...text.matchAll(/mailto:[^"'\s>]*/gi), ...text.matchAll(EMAIL)].map((m) => m[0]).filter((e) => !/@(2x|3x)\b|\.(png|jpg|webp|svg)$/i.test(e) && !/^[\w.-]+@[\d.]+$/.test(e));
}
/** Ads, affiliate links, sponsorships and tip jars. */
export function monetisation(text) {
  return [...text.matchAll(MONEY)].map((m) => m[0]);
}
