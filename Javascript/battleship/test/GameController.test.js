import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import Ship from "../src/core/Ship.js";
import GameController from "../src/gameController.js";

describe("GameController", () => {
  let controller;

  beforeEach(() => {
    controller = new GameController();
  });

  test("inicia una partida nueva con turnos limpios y flotas colocadas", () => {
    controller.startNewGame();

    expect(controller.currentTurn).toBe("human");
    expect(controller.gameOver).toBe(false);
    expect(controller.winner).toBeNull();
    expect(controller.human.gameboard.ships.length).toBeGreaterThan(0);
    expect(controller.computer.gameboard.ships.length).toBeGreaterThan(0);
  });

  test("coloca toda la flota sin solapamientos y con la cantidad exacta de celdas", () => {
    const lengths = [5, 4, 3, 3, 2];
    const expectedCells = lengths.reduce((sum, len) => sum + len, 0);

    controller.placeFleetRandom(controller.human, lengths);

    let occupiedCells = 0;
    for (let r = 0; r < controller.human.gameboard.size; r += 1) {
      for (let c = 0; c < controller.human.gameboard.size; c += 1) {
        if (controller.human.gameboard.getCell([r, c]) !== null) {
          occupiedCells += 1;
        }
      }
    }

    expect(controller.human.gameboard.ships).toHaveLength(lengths.length);
    expect(occupiedCells).toBe(expectedCells);
  });

  test("ejecuta el ataque del humano y luego la respuesta de la computadora", () => {
    controller.startNewGame();
    const randomMoveSpy = jest
      .spyOn(controller.computer, "getRandomMove")
      .mockReturnValue([0, 0]);

    const result = controller.playTurns([2, 2]);

    expect(result.ok).toBe(true);
    expect(result.humanAttack.coords).toEqual([2, 2]);
    expect(result.computerAttack.coords).toEqual([0, 0]);
    expect(controller.human.gameboard.attackedCells.has("0,0")).toBe(true);
    expect(controller.currentTurn).toBe("human");
    expect(controller.gameOver).toBe(false);

    randomMoveSpy.mockRestore();
  });

  test("no hace responder a la computadora si el ataque humano no es válido", () => {
    controller.startNewGame();
    controller.playTurns([3, 3]);

    const randomMoveSpy = jest.spyOn(controller.computer, "getRandomMove");
    const repeatedResult = controller.playTurns([3, 3]);

    expect(repeatedResult.ok).toBe(false);
    expect(randomMoveSpy).not.toHaveBeenCalled();

    randomMoveSpy.mockRestore();
  });

  test("finaliza la partida y declara ganador al humano al hundir el último barco", () => {
    controller.resetGame();
    const enemyShip = new Ship(1);
    controller.computer.gameboard.placeShip(enemyShip, [4, 4], "horizontal");

    const randomMoveSpy = jest.spyOn(controller.computer, "getRandomMove");
    const result = controller.playTurns([4, 4]);

    expect(result.ok).toBe(true);
    expect(result.gameOver).toBe(true);
    expect(result.winner).toBe("human");
    expect(controller.gameOver).toBe(true);
    expect(controller.winner).toBe("human");
    expect(randomMoveSpy).not.toHaveBeenCalled();

    // Un disparo posterior con gameOver activo debe ser rechazado
    expect(controller.playTurns([0, 0]).ok).toBe(false);

    randomMoveSpy.mockRestore();
  });
});
