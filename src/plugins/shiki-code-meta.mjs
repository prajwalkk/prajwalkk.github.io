// Keeps the language and an optional file name on each code block, for the frame around it:
//   ```python title="batcher.py" {5}
export function codeMeta() {
  return {
    name: 'vl-code-meta',
    pre(node) {
      const raw = this.options.meta?.__raw ?? '';
      const file = raw.match(/(?:title|file)=(["'])(.+?)\1/)?.[2];
      node.properties['data-lang'] = this.options.lang;
      if (file) node.properties['data-file'] = file;
    },
  };
}
