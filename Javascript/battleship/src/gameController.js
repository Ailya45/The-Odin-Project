import Player from "./core/Player.js";
import Ship from "./core/Ship.js";

const FLEET_LENGTHS = [5, 4, 3, 3, 2];

export default class GameController {
  constructor() {
    this.resetGame();
  }

  resetGame(mode = this.mode ?? "vs-computer") {
    this.mode = mode;
    this.human = new Player("human");
    this.computer = new Player(mode === "two-players" ? "human" : "computer");
    this.currentTurn = "player1";
    this.placementPlayer = "player1";
    this.phase = "placement";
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

  startNewGame({ mode } = {}) {
    this.resetGame(mode);
    this.placeFleetRandom(this.human);
    this.placeFleetRandom(this.computer);
    this.placementPlayer = "player1";
    this.phase = "placement";
  }

  confirmPlacement() {
    if (this.phase !== "placement") {
      return { ok: false, reason: "not_placement" };
    }

    if (this.mode === "two-players") {
      if (this.placementPlayer === "player1") {
        this.placementPlayer = "player2";
        return {
          ok: true,
          phase: "placement",
          nextPlacementPlayer: "player2",
          needsPassScreen: true,
        };
      }
    }

    this.phase = "battle";
    this.currentTurn = "player1";
    return {
      ok: true,
      phase: "battle",
      currentTurn: this.currentTurn,
      needsPassScreen: this.mode === "two-players",
    };
  }

  startBattle() {
    const activeBoard = this.#getPlacementBoard();
    if (!activeBoard || activeBoard.ships.length === 0) return false;
    const result = this.confirmPlacement();
    return Boolean(result?.ok);
  }

  movePlayerShip(shipIndex, coords, orientation) {
    if (this.phase !== "placement") return false;

    const board = this.#getPlacementBoard();
    const entry = board?.ships[shipIndex];
    if (!entry) return false;

    const targetOrientation = orientation ?? entry.orientation;
    return board.moveShip(entry.ship, coords, targetOrientation);
  }

  #getPlacementBoard() {
    if (this.mode === "two-players" && this.placementPlayer === "player2") {
      return this.computer.gameboard;
    }
    return this.human.gameboard;
  }

  #getBattleTurnBoard() {
    if (this.mode === "two-players" && this.currentTurn === "player2") {
      return this.computer.gameboard;
    }
    return this.human.gameboard;
  }

  playTurns(coords) {
    if (this.gameOver || this.phase !== "battle") {
      return {
        valid: false,
        reason: this.gameOver ? "game_over" : "placement_phase",
      };
    }

    if (this.mode === "two-players") {
      const isPlayer1Turn = this.currentTurn === "player1";
      const defender = isPlayer1Turn ? this.computer : this.human;

      const attackResult = defender.gameboard.receiveAttack(coords);
      if (!attackResult.valid) {
        return attackResult;
      }

      if (defender.gameboard.allShipsSunk()) {
        this.gameOver = true;
        this.winner = this.currentTurn;
        return {
          ...attackResult,
          attacker: this.currentTurn,
          gameOver: true,
          winner: this.winner,
          needsPassScreen: false,
        };
      }

      this.currentTurn = isPlayer1Turn ? "player2" : "player1";

      return {
        ...attackResult,
        attacker: isPlayer1Turn ? "player1" : "player2",
        gameOver: false,
        winner: null,
        needsPassScreen: true,
        nextPlayer: this.currentTurn,
      };
    }

    const humanAttack = this.computer.gameboard.receiveAttack(coords);
    if (!humanAttack.valid) {
      return humanAttack;
    }

    if (this.computer.gameboard.allShipsSunk()) {
      this.gameOver = true;
      this.winner = "player1";
      return {
        ...humanAttack,
        humanAttack,
        computerAttack: null,
        gameOver: true,
        winner: this.winner,
        needsPassScreen: false,
      };
    }

    const aiCoords =
      typeof this.computer.getNextMove === "function"
        ? this.computer.getNextMove(this.human.gameboard)
        : this.computer.getRandomMove(this.human.gameboard);

    const computerAttack = this.human.gameboard.receiveAttack(aiCoords);

    if (
      computerAttack.valid &&
      computerAttack.hit &&
      typeof this.computer.recordHit === "function"
    ) {
      this.computer.recordHit(computerAttack.coords, this.human.gameboard);
    }

    if (this.human.gameboard.allShipsSunk()) {
      this.gameOver = true;
      this.winner = "computer";
    }

    return {
      ...humanAttack,
      humanAttack,
      computerAttack,
      gameOver: this.gameOver,
      winner: this.winner,
      needsPassScreen: false,
    };
  }
}
