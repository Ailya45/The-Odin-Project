import { describe, expect, test } from "@jest/globals";
import Ship from "../src/core/Ship.js";

describe("Ship", () => {
  test("inicializa con la longitud indicada, 0 impactos y sin hundir", () => {
    const ship = new Ship(3);

    expect(ship.length).toBe(3);
    expect(ship.hits).toBe(0);
    expect(ship.isSunk()).toBe(false);
  });

  test("incrementa los impactos al llamar a hit()", () => {
    const ship = new Ship(4);

    ship.hit();
    expect(ship.hits).toBe(1);

    ship.hit();
    expect(ship.hits).toBe(2);
  });

  test("no se hunde mientras los impactos sean menores a su longitud", () => {
    const ship = new Ship(3);

    ship.hit();
    ship.hit();

    expect(ship.isSunk()).toBe(false);
  });

  test("se hunde cuando los impactos igualan o superan su longitud", () => {
    const ship = new Ship(2);

    ship.hit();
    ship.hit();

    expect(ship.isSunk()).toBe(true);
  });
});
