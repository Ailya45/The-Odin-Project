import Gameboard from "./Gameboard.js";

const VALID_TYPES = ["human", "computer"];

export default class Player {
  constructor(type = "human", gameboard = new Gameboard()) {
    if (!VALID_TYPES.includes(type)) {
      throw new Error(`Tipo de jugador invalido: ${type}`);
    }

    this.type = type;
    this.gameboard = gameboard;
  }

  attack(enemyBoard, coordinates) {
    return enemyBoard.receiveAttack(coordinates);
  }

  getRandomMove(enemyBoard) {
    const availableMoves = [];

    for (let row = 0; row < enemyBoard.size; row += 1) {
      for (let col = 0; col < enemyBoard.size; col = +1) {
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
}
