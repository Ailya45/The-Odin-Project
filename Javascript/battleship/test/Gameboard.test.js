import { beforeEach, describe, expect, test } from "@jest/globals";
import Gameboard from "../src/core/Gameboard.js";
import Ship from "../src/core/Ship.js";

describe("Gameboard", () => {
  let board;

  beforeEach(() => {
    board = new Gameboard();
  });

  test("coloca barcos en horizontal y vertical dentro de los límites", () => {
    const horizontalShip = new Ship(3);
    const verticalShip = new Ship(4);

    expect(board.placeShip(horizontalShip, [0, 1], "horizontal")).toBe(true);
    expect(board.placeShip(verticalShip, [2, 5], "vertical")).toBe(true);

    expect(board.getCell([0, 1])).toBe(horizontalShip);
    expect(board.getCell([0, 2])).toBe(horizontalShip);
    expect(board.getCell([0, 3])).toBe(horizontalShip);

    expect(board.getCell([2, 5])).toBe(verticalShip);
    expect(board.getCell([3, 5])).toBe(verticalShip);
    expect(board.getCell([4, 5])).toBe(verticalShip);
    expect(board.getCell([5, 5])).toBe(verticalShip);
  });

  test("rechaza colocar barcos fuera de los límites y no deja celdas a medias", () => {
    const ship = new Ship(4);

    expect(board.placeShip(ship, [0, 8], "horizontal")).toBe(false);
    expect(board.getCell([0, 8])).toBeNull();
    expect(board.getCell([0, 9])).toBeNull();
    expect(board.ships).toHaveLength(0);
  });

  test("rechaza colocar un barco si se superpone con otro existente", () => {
    const shipA = new Ship(3);
    const shipB = new Ship(3);

    board.placeShip(shipA, [2, 2], "horizontal");
    const placedOverlap = board.placeShip(shipB, [1, 3], "vertical");

    expect(placedOverlap).toBe(false);
    expect(board.getCell([1, 3])).toBeNull();
    expect(board.getCell([2, 3])).toBe(shipA);
    expect(board.getCell([3, 3])).toBeNull();
  });

  test("registra impactos en el barco y marca cuando se hunde", () => {
    const ship = new Ship(2);
    board.placeShip(ship, [4, 5], "horizontal");

    const firstHit = board.receiveAttack([4, 5]);
    expect(firstHit).toEqual({
      valid: true,
      hit: true,
      sunk: false,
      coords: [4, 5],
    });
    expect(ship.hits).toBe(1);

    const secondHit = board.receiveAttack([4, 6]);
    expect(secondHit).toEqual({
      valid: true,
      hit: true,
      sunk: true,
      coords: [4, 6],
    });
    expect(ship.isSunk()).toBe(true);
  });

  test("registra ataques fallidos en missedAttacks y devuelve copia segura", () => {
    const attack = board.receiveAttack([7, 7]);
    expect(attack).toEqual({
      valid: true,
      hit: false,
      sunk: false,
      coords: [7, 7],
    });

    const misses = board.getMissedAttacks();
    expect(misses).toEqual([[7, 7]]);

    // Modificar la copia devuelta no debe alterar el estado interno del tablero
    misses.push([9, 9]);
    expect(board.getMissedAttacks()).toEqual([[7, 7]]);
  });

  test("rechaza ataques repetidos o fuera del tablero", () => {
    board.receiveAttack([3, 3]);

    expect(board.receiveAttack([3, 3])).toEqual({
      valid: false,
      reason: "already_attacked",
    });
    expect(board.receiveAttack([-1, 0])).toEqual({
      valid: false,
      reason: "out_of_bounds",
    });
    expect(board.receiveAttack([10, 10])).toEqual({
      valid: false,
      reason: "out_of_bounds",
    });
  });

  test("inspecciona una sección del tablero con getArea()", () => {
    const ship = new Ship(2);
    board.placeShip(ship, [1, 1], "horizontal");

    const area = board.getArea([1, 1], [2, 2]);
    expect(area).toEqual([
      [ship, ship],
      [null, null],
    ]);
  });

  test("informa correctamente si todos los barcos están hundidos", () => {
    // Sin barcos colocados no debe reportar todos hundidos
    expect(board.allShipsSunk()).toBe(false);

    const ship1 = new Ship(1);
    const ship2 = new Ship(2);
    board.placeShip(ship1, [0, 0], "horizontal");
    board.placeShip(ship2, [8, 0], "horizontal");

    board.receiveAttack([0, 0]);
    expect(board.allShipsSunk()).toBe(false);

    board.receiveAttack([8, 0]);
    board.receiveAttack([8, 1]);
    expect(board.allShipsSunk()).toBe(true);
  });
});
