import Gameboard from "./Gameboard.js";

const VALID_TYPES = ["human", "computer"];

export default class Player {
  constructor(type = "human", gameboard = new Gameboard()) {
    if (!VALID_TYPES.includes(type)) {
      throw new Error(`Tipo de jugador invalido: ${type}`);
    }

    this.type = type;
    this.gameboard = gameboard;
    this.targetQueue = [];
  }

  attack(enemyBoard, coordinates) {
    return enemyBoard.receiveAttack(coordinates);
  }

  getRandomMove(enemyBoard) {
    const availableMoves = [];

    for (let row = 0; row < enemyBoard.size; row += 1) {
      for (let col = 0; col < enemyBoard.size; col += 1) {
        const key = `${row},${col}`;
        if (!enemyBoard.attackedCells.has(key)) {
          availableMoves.push([row, col]);
        }
      }
    }

    if (availableMoves.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * availableMoves.length);
    return availableMoves[randomIndex];
  }

  recordHit(coords, enemyBoard) {
    if (!Array.isArray(coords)) return;
    const [row, col] = coords;
    const size = enemyBoard.size ?? 10;

    const candidates = [
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
      [row, col + 1],
    ];

    for (const [r, c] of candidates) {
      if (r < 0 || r >= size || c < 0 || c >= size) continue;

      const key = `${r},${c}`;
      if (enemyBoard.attackedCells.has(key)) continue;

      const alreadyQueued = this.targetQueue.some(
        ([qr, qc]) => qr === r && qc === c,
      );
      if (!alreadyQueued) {
        this.targetQueue.push([r, c]);
      }
    }
  }

  getNextMove(enemyBoard) {
    const size = enemyBoard.size ?? 10;

    while (this.targetQueue.length > 0) {
      const [r, c] = this.targetQueue.shift();
      if (r >= 0 && r < size && c >= 0 && c < size) {
        const key = `${r},${c}`;
        if (!enemyBoard.attackedCells.has(key)) {
          return [r, c];
        }
      }
    }

    return this.getRandomMove(enemyBoard);
  }
}
