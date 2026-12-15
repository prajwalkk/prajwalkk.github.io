// The rehype plugins that shape posts: code frames and figures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import rehypeCodeFrame from '../src/plugins/rehype-code-frame.mjs';
import rehypeFigures from '../src/plugins/rehype-figures.mjs';
import { el, text } from '../src/plugins/hast.mjs';

test('code blocks get a frame with the language, file name and a Copy button', () => {
  const pre = el('pre', { 'data-lang': 'ts', 'data-file': 'main.ts' }, [text('x')]);
  const tree = el('root', {}, [pre]);
  rehypeCodeFrame()(tree);
  const frame = tree.children[0];
  assert.deepEqual(frame.properties.className, ['code', 'has-file']);
  const [tab, copy, status] = frame.children;
  assert.equal(tab.children[0].children[0].value, 'main.ts');
  assert.equal(tab.children[1].children[0].value, 'ts');
  assert.equal(copy.tagName, 'button');
  assert.equal(copy.properties.ariaLabel, 'Copy code');
  assert.equal(copy.children[0].tagName, 'svg');
  assert.equal(status.properties.ariaLive, 'polite');
});

test('plain text blocks show no language', () => {
  const tree = el('root', {}, [el('pre', { dataLang: 'text' }, [])]);
  rehypeCodeFrame()(tree);
  assert.deepEqual(tree.children[0].children[0].children[1].children, []);
});

test('a picture on its own line becomes a figure with a caption', () => {
  const tree = el('root', {}, [el('p', {}, [el('img', { src: 'https://x/a.jpg', alt: 'A', title: 'Caption, [link](https://x)' })])]);
  rehypeFigures()(tree, {});
  const fig = tree.children[0];
  assert.equal(fig.tagName, 'figure');
  assert.equal(fig.children[0].properties.loading, 'lazy');
  assert.equal(fig.children[1].tagName, 'figcaption');
  assert.equal(fig.children[1].children[1].tagName, 'a');
});
