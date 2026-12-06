export default class Gameboard {
  constructor(size = 10) {
    this.size = size;
    this.grid = Array.from({ length: size }, () => Array(size).fill(null));
    this.ships = [];
    this.missedAttacks = [];
    this.attackedCells = new Set();
  }

  #isInsideBoard([row, col]) {
    return (
      Number.isInteger(row) &&
      Number.isInteger(col) &&
      row >= 0 &&
      row < this.size &&
      col >= 0 &&
      col < this.size
    );
  }
  #getShipCoordinates(length, [row, col], orientation) {
    const coordinates = [];
    for (let i = 0; i < length; i++) {
      const nextRow = row + (orientation === "vertical" ? i : 0);
      const nextCol = col + (orientation === "horizontal" ? i : 0);
      coordinates.push([nextRow, nextCol]);
    }
    return coordinates;
  }
  placeShip(ship, [row, col], orientation) {
    if (!ship || (orientation !== "horizontal" && orientation !== "vertical"))
      return false;

    const coordinates = this.#getShipCoordinates(
      ship.length,
      [row, col],
      orientation,
    );

    const canPlace = coordinates.every(
      ([row, col]) =>
        this.#isInsideBoard([row, col]) && this.grid[row][col] === null,
    );

    if (!canPlace) return false;

    for (const [row, col] of coordinates) {
      this.grid[row][col] = ship;
    }
    this.ships.push({ ship, coordinates, orientation });
    return true;
  }

  receiveAttack([row, col]) {
    if (!this.#isInsideBoard([row, col]))
      return { valid: false, reason: "out_of_bounds" };

    const key = `${row},${col}`;

    if (this.attackedCells.has(key))
      return { valid: false, reason: "already_attacked" };

    this.attackedCells.add(key);

    const targetShip = this.grid[row][col];

    if (targetShip) {
      targetShip.hit();
      return {
        valid: true,
        hit: true,
        sunk: targetShip.isSunk(),
        coords: [row, col],
      };
    }
    this.missedAttacks.push([row, col]);
    return {
      valid: true,
      hit: false,
      sunk: false,
      coords: [row, col],
    };
  }

  allShipsSunk() {
    if (this.ships.length === 0) return false;
    return this.ships.every(({ ship }) => ship.isSunk());
  }

  getCell([row, col]) {
    if (!this.#isInsideBoard([row, col])) return null;
    return this.grid[row][col];
  }

  getArea([startRow, startCol], [endRow, endCol]) {
    const section = [];
    for (let r = startRow; r <= endRow; r += 1) {
      const rowSlice = [];
      for (let c = startCol; c <= endCol; c += 1) {
        rowSlice.push(this.getCell([r, c]));
      }
      section.push(rowSlice);
    }
    return section;
  }

  getMissedAttacks() {
    return this.missedAttacks.map(([row, col]) => [row, col]);
  }
}
