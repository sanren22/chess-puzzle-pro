export function rotateShape(shape, rotation) {
  let result = [...shape];

  for (let i = 0; i < rotation; i++) {
    result = result.map(([r, c]) => [c, -r]);
  }

  const minRow = Math.min(...result.map(p => p[0]));
  const minCol = Math.min(...result.map(p => p[1]));

  return result.map(([r, c]) => [r - minRow, c - minCol]);
}