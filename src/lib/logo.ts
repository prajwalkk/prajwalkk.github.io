// The loop-controller mark, as strokes on one shared viewBox so it can morph.
// "lim logo_size -> small = ∞": as the mark shrinks it sheds the buttons, then the stem and curl,
// then the loop eases into an infinity sign. Thresholds from the logo kit (sizes are px of width).
export const VIEWBOX = '-12 -16 344 252';
export const LOOP = 'M160 118C176 96 186 74 204 62H262C273 62 280 69 284 79C290 99 294 124 294 152C294 186 280 202 262 202C246 202 236 188 228 172C222 160 214 156 204 156C186 156 172 140 160 118C144 96 134 74 116 62H58C47 62 40 69 36 79C30 99 26 124 26 152C26 186 40 202 58 202C74 202 84 188 92 172C98 160 106 156 116 156C134 156 148 140 160 118Z';
export const INF = 'M160.00 132.00C168.77 119.28 177.54 106.49 187.67 94.94C197.79 83.39 209.39 72.89 223.17 67.23C236.95 61.58 253.41 61.23 267.99 72.08C282.56 82.93 294.00 106.57 294.00 132.00C294.00 157.43 282.56 181.07 267.99 191.92C253.41 202.77 236.95 202.42 223.17 196.77C209.39 191.11 197.79 180.61 187.67 169.06C177.54 157.51 168.77 144.72 160.00 132.00C151.23 119.28 142.46 106.49 132.33 94.94C122.21 83.39 110.61 72.89 96.83 67.23C83.05 61.58 66.59 61.23 52.01 72.08C37.44 82.93 26.00 106.57 26.00 132.00C26.00 157.43 37.44 181.07 52.01 191.92C66.59 202.77 83.05 202.42 96.83 196.77C110.61 191.11 122.21 180.61 132.33 169.06C142.46 157.51 151.23 144.72 160.00 132.00';
export const STEM = 'M116 62C126 52 132 40 128 24';
export const CURL = 'M256 62C278 60 292 46 290 28C288 10 264 4 254 17C246 28 254 40 268 37';
export const CURL_SHORT = 'M256 62C278 60 292 46 290 28C288 10 264 4 254 17';

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// How far along each change is at a given width in px
export function stage(size: number) {
  return {
    morph: ease((72 - size) / (72 - 18)),   // 0 = controller, 1 = infinity
    buttons: ease((96 - size) / (96 - 64)), // buttons fade 96 -> 64
    stem: ease((40 - size) / (40 - 24)),    // stem and curl fade 40 -> 24
    stroke: 20 + 16 * ease((256 - size) / (256 - 16)),
  };
}
