---
post: tech-escapades/nokia-to-android
hash: sha256:312fb7d441f7993922f1dbc8948df43eccd3f5d5be3e29b64bb6d106203442ee
detector: clean
verdict: pass   # pass or fail, set by whoever ran the critique
---

## Findings

Method: the Impeccable critique skill (/impeccable critique), dual-agent: A (design review, isolated) and B (detector and browser measurements, isolated). Page: the rendered post at 390 and 1440 wide, light and dark, motion off. B: `impeccable detect` on the built page and the URL at 390 and 1440, no findings; no overflow, no console errors; captions and the attribution pass AA (6.9 light, 7.6 dark); no picture is upscaled; the 1202 and 3110 pictures have equal heights.

Design verdict (A): specific to the Darshini system, not interchangeable. No P0. One P1, two P2, five P3. Heuristics 3, 5, 7 and 9 are not applicable on a Read surface; the rest scored 3 or 4.

Fixed:
- F1 (P1) The build's typography pass turned the dot runs in the quoted YouTube comment into single ellipses ("method......" lost three dots), so the page claimed "typed exactly" and did not deliver. The quote is now written as an MDX string, which skips the pass. The built page keeps the dots exactly as written (6 after "method", 4 after "ton").
- F2 (P2) The 3110 picture appeared before the text named it. The shelf now sits after the paragraph that introduces the 3110c. No words changed.
- F3 (P2) The attribution rules lost to `.text p` on specificity, so the line floated 20px away from the quote. Now scoped as `.text blockquote p`; the gap is 8px (0.5rem) and the attribution reads as part of the quote.
- F5 (P3) The quote ran about 20px past the text column. It now has the same maximum width as prose (`--measure-prose`).
- F6 (P3) The 1202 picture shows an Arabic screen; the alt text now says so.
- F7 (P3) The attribution used `<cite>` for a person and a date. It is now a `<footer>` inside the quote, and DESIGN.md (section 7, Quotes) says so.
- Also done: the YouTube screenshot is replaced by the attribution line "me, under that video, 2012" linking the video, and its image file is deleted. It says "me", not a handle.

Not fixed:
- F4 (P3) The 1202 and 3110 shelf fills less of the frame than the other two at 1440. That follows from equal-height shelves, so it is left as designed.
- F8 (P3) The two-row header at 390 is existing DESIGN.md behaviour.
- Carried over: the generated cover repeats the title on the post page (DESIGN.md covers this); the Wikimedia pictures are small files (500 to 570 wide), and larger originals would be sharper; the Pixel row runs wider than the text column, as designed.
