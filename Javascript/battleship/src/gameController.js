import Player from "./core/Player.js";
import Ship from "./core/Ship.js";

const FLEET_LENGTHS = [5, 4, 3, 3, 2];

export default class GameController {
  constructor() {
    this.resetGame();
  }

  resetGame() {
    this.player1 = new Player("human");
    this.player2 = new Player("computer");
    this.currentTurn = "human";
    this.gameOver = false;
    this.winner = null;
  }

  placeFleetRandom(player, lengths = FLEET_LENGTHS) {
    const board = player.gameboard;
    const orientations = ["horizontal", "vertical"];

    for (const length of lengths) {
      let placed = false;
      let attempts = 0;

      while (!placed && attempts < 500) {
        attempts += 1;
        const ship = new Ship(length);
        const orientation =
          orientations[Math.floor(Math.random() * orientations.length)];
        const row = Math.floor(Math.random() * board.size);
        const col = Math.floor(Math.random() * board.size);

        placed = board.placeShip(ship, [row, col], orientation);
      }
      if (!placed) {
        throw new Error(`No se pudo colocar un barco de longitud ${length}`);
      }
    }
  }

  startNewGame() {
    this.resetGame();
    this.placeFleetRandom(this.human);
    this.placeFleetRandom(this.computer);
  }

  playTurns(coords) {
    if (this.gameOver || this.currentTurn !== "human") {
      return { ok: false, reason: "invalid_turn_or_game_over" };
    }

    const humanAttack = this.human.attack(this.computer.gameboard, coords);
    if (!humanAttack.valid) {
      return { ok: false, reason: humanAttack.reason, humanAttack };
    }

    if (this.computer.gameboard.allShipsSunk()) {
      this.gameOver = true;
      this.winner = this.human;
      return {
        ok: true,
        humanAttack,
        computerAttack: null,
        gameOver: true,
        winner: this.human,
      };
    }

    this.currentTurn = "computer";
    const computerCoords = this.computer.getRandomMove(this.human.gameboard);
    const computerAttack = computerCoords
      ? this.computer.attack(this.human.gameboard, computerCoords)
      : null;

    if (this.human.gameboard.allShipsSunk()) {
      this.gameOver = true;
      this.winner = this.computer;
      return {
        ok: true,
        humanAttack,
        computerAttack,
        gameOver: true,
        winner: this.computer,
      };
    }

    this.currentTurn = "human";

    return {
      ok: true,
      humanAttack,
      computerAttack,
      gameOver: false,
      winner: null,
    };
  }
}
