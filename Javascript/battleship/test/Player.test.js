import { beforeEach, describe, expect, test } from "@jest/globals";
import Gameboard from "../src/core/Gameboard.js";
import Player from "../src/core/Player.js";
import Ship from "../src/core/Ship.js";

describe("Player", () => {
  let human;
  let computer;

  beforeEach(() => {
    human = new Player("human");
    computer = new Player("computer");
  });

  test("inicializa con tipo y su propio Gameboard", () => {
    expect(human.type).toBe("human");
    expect(human.gameboard).toBeInstanceOf(Gameboard);

    expect(computer.type).toBe("computer");
    expect(computer.gameboard).toBeInstanceOf(Gameboard);
  });

  test("rechaza un tipo de jugador no válido", () => {
    expect(() => new Player("alien")).toThrow();
  });

  test("ataca un tablero enemigo y registra el resultado", () => {
    const ship = new Ship(2);
    computer.gameboard.placeShip(ship, [1, 1], "horizontal");

    const hitResult = human.attack(computer.gameboard, [1, 1]);
    expect(hitResult).toEqual({
      valid: true,
      hit: true,
      sunk: false,
      coords: [1, 1],
    });
    expect(ship.hits).toBe(1);

    const missResult = human.attack(computer.gameboard, [5, 5]);
    expect(missResult).toEqual({
      valid: true,
      hit: false,
      sunk: false,
      coords: [5, 5],
    });
  });

  test("genera jugadas aleatorias válidas y nunca repite coordenadas atacadas", () => {
    const targetBoard = new Gameboard();
    const size = targetBoard.size;
    const totalCells = size * size;

    // Llenamos 99 de las 100 celdas como ya atacadas, dejando solo [9, 9] libre
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!(r === 9 && c === 9)) {
          targetBoard.receiveAttack([r, c]);
        }
      }
    }

    const move = computer.getRandomMove(targetBoard);
    expect(move).toEqual([9, 9]);
    expect(targetBoard.attackedCells.size).toBe(totalCells - 1);
  });

  test("devuelve null si no quedan coordenadas disponibles para atacar", () => {
    const fullBoard = new Gameboard();

    for (let r = 0; r < fullBoard.size; r += 1) {
      for (let c = 0; c < fullBoard.size; c += 1) {
        fullBoard.receiveAttack([r, c]);
      }
    }

    expect(computer.getRandomMove(fullBoard)).toBeNull();
  });
});
