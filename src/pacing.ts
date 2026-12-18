// Chapters map page percentages to the authored mechanical cue sheet.
// Retiming the film never changes the physical state at a seat or release.
export const chapters = [
  {
    at: 0,
    cue: 0,
    name: "Origin",
    title: "Freight in motion",
    caption: "Container loading",
  },
  {
    at: 13,
    cue: 15,
    name: "Road",
    title: "Road freight",
    caption: "From the yard to the quay",
  },
  {
    at: 28,
    cue: 27,
    name: "Export port",
    title: "Port transfer",
    caption: "From trailer to vessel",
  },
  {
    at: 43,
    cue: 40,
    name: "Ocean",
    title: "Ocean freight",
    caption: "Across open water",
  },
  {
    at: 63,
    cue: 54,
    name: "Import port",
    title: "Port arrival",
    caption: "From vessel to rail terminal",
  },
  {
    at: 78,
    cue: 74,
    name: "Rail",
    title: "Rail freight",
    caption: "Inland by train",
  },
  {
    at: 92,
    cue: 87,
    name: "Delivery",
    title: "Final delivery",
    caption: "Unloading at the distribution centre",
  },
];
export function cue(progress: number) {
  let i = chapters.length - 1;
  while (i && progress < chapters[i].at) i--;
  const a = chapters[i],
    b = chapters[i + 1] ?? { at: 100, cue: 100 };
  return a.cue + ((b.cue - a.cue) * (progress - a.at)) / (b.at - a.at);
}
