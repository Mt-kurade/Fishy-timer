// Cycle through the full palette before repeating a shade within each school.
const pastelFishColors = [
  '#d65c89', // pink
  '#378fca', // sky blue
  '#b48319', // butter yellow
  '#8265c6', // lavender
  '#359873', // mint
  '#d7754e'  // peach
];

function createFishColorCycle() {
  let next = 0;
  return () => {
    const color = pastelFishColors[next];
    next = (next + 1) % pastelFishColors.length;
    return color;
  };
}
