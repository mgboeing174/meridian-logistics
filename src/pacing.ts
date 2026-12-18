// Page percentages are independent of the absolute mechanical cues.
// Keep the end of the film open for the pullback after touchdown.
export const chapters = [
  { at: 0, cue: 0 },
  { at: 13, cue: 15 },
  { at: 28, cue: 27 },
  { at: 43, cue: 40 },
  { at: 63, cue: 54 },
  { at: 78, cue: 74 },
  { at: 92, cue: 87 },
];
const cuts = [...chapters, { at: 97.55, cue: 97.2 }, { at: 100, cue: 100 }];
const rates = cuts.map(({ at, cue }, i) => {
  const a = cuts[Math.max(0, i - 1)],
    b = cuts[Math.min(cuts.length - 1, i + 1)];
  return (b.cue - a.cue) / (b.at - a.at);
});
export function cue(progress: number) {
  let i = 0;
  while (i < cuts.length - 2 && progress > cuts[i + 1].at) i++;
  const a = cuts[i],
    b = cuts[i + 1],
    d = b.at - a.at,
    u = (progress - a.at) / d;
  return (
    a.cue +
    (b.cue - a.cue) * u * u * (3 - 2 * u) +
    u * (1 - u) * d * ((1 - u) * rates[i] - u * rates[i + 1])
  );
}
