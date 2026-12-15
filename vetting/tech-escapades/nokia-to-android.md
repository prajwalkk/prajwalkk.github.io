---
post: tech-escapades/nokia-to-android
hash: sha256:feb58f0dbd64df1319861193878c2f598ec54da30b28c73da26206ba6f647fa5
detector: clean
verdict: pass   # pass or fail, set by whoever ran the critique
---

## Findings

Method: Impeccable critique, two isolated assessments. A: design review of the rendered page at 390 and 1360, light and dark. B: detector on the rendered page (390 and 1360, light and dark, advisories on) plus measurements in a browser.

Detector: no primary findings. Advisories only: "Commons." alone on the last line of two captions at 1360 (fixed with text-wrap: pretty on captions). No sideways scroll at any width. Contrast of quote and captions passes AA (6.9 light, 7.6 dark). Every picture has alt text; ten of eleven have a caption with author, licence and source, and the eleventh is the author's own screenshot.

Design verdict: mostly specific to the Darshini system (board, bill, ring, paper-framed pictures). The post body is the weaker part.

Fixed:
- F1 (P1) Two portrait pictures floated at once and text wrapped around both. A portrait now clears the one before it, so floats never overlap.
- F2 (P1) The Redmi 1S picture floated with no text beside it and left a hole. A portrait followed straight by a heading, picture or code block now sits in the flow.
- F7 (P2) The quote was the quietest thing on the page: muted text and a faint bar. Now body colour and the strong border colour.
- Caption last-line stragglers, as above.

Not fixed, for Prajwal to decide:
- F1 remains partly: the text beside the 1202 and 3110 pictures steps in because the pictures have different widths. Putting them in one <Shelf> would fix it, but that changes the post's layout.
- F5 (P1) The YouTube comment screenshot is a 1196 by 93 strip, so its text is tiny on a phone. It is never drawn wider than its file. A tighter crop saved larger would fix it, and only the original can do that.
- F4 (P2) The generated cover repeats the title on the post page (DESIGN.md covers this).
- F6 (P2) The Wikimedia pictures are small files (500 to 570 wide); larger originals would be sharper.
- F9 (P2) The Pixel row runs wider than the text column. Left as designed: pictures may be wider than the prose.
- F3, F8, F10, F11, F12 (P3): picture widths vary by file, caption layout, default Sources bullets, the closing bill's title, empty space under Comments.
- Not a bug: F13, the pinned footer drawn over a full-page screenshot.
