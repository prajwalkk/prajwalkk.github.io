---
post: tech-escapades/one-terminal-windows-wsl-raspberry-pi
hash: sha256:64db0c2ca652528b4d760351315fb5e6a7f063fc8eeabda63aa59ac97f1d193b
detector: clean
verdict: pass   # pass or fail, set by whoever ran the critique
---

## Findings

Method: Impeccable critique, two isolated assessments. A: design review of the rendered page at 390, 1360 and 320 (diagram), light and dark. B: detector on the rendered page (390 and 1360, light and dark, advisories on) plus measurements in a browser. Run on the built page after the callout and diagram were redesigned.

Detector: no primary findings. Advisories only: a one-word last line in the description at 390 and in the bill's "Written for" row at 1360. Contrast of every new element passes AA in both themes (warning title 6.7 light, 9.8 dark; flow arrow labels 6.9 and 7.6). No sideways scroll and no small tap targets at 320, 390, 768 or 1360.

Design verdict: specific to the Darshini system; no template feel. Heuristics 3 to 4 of 4 across the board.

Fixed:
- F1 (P2) The cheat-sheet table had no spacing after it, no row rules and no header look. Now ruled rows, a mono header and room after, in core.css with tokens.
- F2 (P2) Diagram arrowheads touched the boxes. Now clear of them.
- F3 (P2) "OpenCode pane" was wider than its box at 320. Smaller type and overflow wrapping in the branch boxes.
- F5 (P3) Dark theme: the diagram's boards were hard to tell from the page. They now have a board-line hairline.
- F6 (P3) Paper slips inside the diagram were undocumented. DESIGN.md says so now.
- F10 (P2) The warning notice was tight inside its frame on phones. More padding.

Not a bug: F8 (empty bill) was the pinned footer drawn over a full-page screenshot; the bill is complete.

Left alone, all P3 and not caused by this post: F4 (screen-reader cue on the fork), F7 (no scroll cue on wide code lines), F9 (the closed outline card looks dim on phones), F11 (cover repeats the title; the cover is generated under DESIGN.md), F12 (default bullets in the "In the Rex app" list).
