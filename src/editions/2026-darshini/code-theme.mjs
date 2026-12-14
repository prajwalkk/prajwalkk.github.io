// Code colours for the 2026 Darshini edition. Code blocks sit on a dark red-oxide slab in both themes.
const c = { bg: '#2A0F0A', fg: '#EDE8E1', comment: '#C79A85', keyword: '#FFCB3D', fn: '#F0AC45', number: '#9FC9B4', string: '#E9C9A8', type: '#F2B8A0', punct: '#D6A893' };

/** @type {import('shiki').ThemeRegistration} */
export const codeTheme = {
  name: 'darshini-2026',
  type: 'dark',
  colors: { 'editor.background': c.bg, 'editor.foreground': c.fg },
  settings: [
    { settings: { foreground: c.fg, background: c.bg } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.comment, fontStyle: 'italic' } },
    { scope: ['keyword', 'storage', 'storage.type', 'keyword.control', 'keyword.operator.new', 'variable.language', 'support.function.builtin', 'entity.name.function.shell', 'support.function'], settings: { foreground: c.keyword } },
    { scope: ['entity.name.function', 'meta.function-call', 'support.function.call', 'variable.function'], settings: { foreground: c.fn } },
    { scope: ['constant.numeric', 'constant.language', 'constant.character', 'support.constant'], settings: { foreground: c.number } },
    { scope: ['string', 'string.quoted', 'markup.inline.raw'], settings: { foreground: c.string } },
    { scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class', 'entity.name.tag', 'entity.other.attribute-name'], settings: { foreground: c.type } },
    { scope: ['punctuation', 'meta.brace', 'keyword.operator'], settings: { foreground: c.punct } },
    { scope: ['markup.inserted'], settings: { foreground: c.number } },
    { scope: ['markup.deleted'], settings: { foreground: c.type } },
  ],
};
