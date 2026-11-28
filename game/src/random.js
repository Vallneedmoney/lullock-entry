// A small seeded random generator, so a screenshot seed always lays the same stars out.
// Mulberry32: tiny, deterministic, good enough for scattered stars and fireflies.

export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed field of stars for one seed: x, y, radius, twinkle phase. */
export function makeStars(random, count, width, height) {
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: random() * width,
      y: random() * height * 0.62,
      r: 0.8 + random() * 1.7,
      phase: random() * Math.PI * 2,
    });
  }
  return stars;
}
