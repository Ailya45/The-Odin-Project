const KNIGHT_MOVES = [
  [2, 1],
  [2, -1],
  [-2, 1],
  [-2, -1],
  [1, 2],
  [1, -2],
  [-1, 2],
  [-1, -2],
];

function isInsideBoard(x, y) {
  return x >= 0 && x <= 7 && y >= 0 && y <= 7;
}

function sameSquare(a, b) {
  return a[0] === b[0] && a[1] === b[1];
}
function knightMoves(start, end) {
  if (
    !Array.isArray(start) ||
    !Array.isArray(end) ||
    start.length !== 2 ||
    end.length !== 2 ||
    !isInsideBoard(start[0], start[1]) ||
    !isInsideBoard(end[0], end[1])
  ) {
    throw new Error(
      "Start and end must be valid [x, y] coordinates from 0 to 7",
    );
  }

  if (sameSquare(start, end)) {
    return [start];
  }

  const queue = [{ pos: start, path: [start] }];
  const visited = new Set([`${start[0]},${start[1]}`]);

  while (queue.length > 0) {
    const {
      pos: [x, y],
      path,
    } = queue.shift();

    for (const [dx, dy] of KNIGHT_MOVES) {
      const nx = x + dx;
      const ny = y + dy;
      const key = `${nx},${ny}`;

      if (!isInsideBoard(nx, ny) || visited.has(key)) {
        continue;
      }
      const nextPath = [...path, [nx, ny]];

      if (sameSquare([nx, ny], end)) {
        return nextPath;
      }

      visited.add(key);
      queue.push({ pos: [nx, ny], path: nextPath });
    }
  }

  return [];
}

function printKnightMoves(start, end) {
  const path = knightMoves(start, end);
  const movesCount = Math.max(0, path.length - 1);
  console.log(`You made it in ${movesCount} moves!  Here's your path:`);
  for (const square of path) {
    console.log(`[${square[0]},${square[1]}]`);
  }
  return path;
}

console.log(knightMoves([0, 0], [1, 2]));
console.log(knightMoves([0, 0], [3, 3]));
console.log(knightMoves([3, 3], [0, 0]));
console.log(knightMoves([0, 0], [7, 7]));
printKnightMoves([3, 3], [4, 3]);
