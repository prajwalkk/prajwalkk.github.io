// Typographic apostrophes (DESIGN.md §8). Markdown text gets them from the pipeline; this does the same for
// the strings it never sees: front matter and picture captions.
export const curl = (s) => s.replace(/(?<=\p{L})'(?=\p{L})/gu, '’');
