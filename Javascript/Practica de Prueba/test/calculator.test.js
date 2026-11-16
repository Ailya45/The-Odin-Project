import calculator from "../calculator";

test("La suma de 2 + 2 es 4", () => {
  expect(calculator.add(2, 2)).toBe(4);
});

test("La resta de 4 - 2 es 2", () => {
  expect(calculator.subtract(4, 2)).toBe(2);
});

test("La multiplicación de 2 * 2 es 4", () => {
  expect(calculator.multiply(2, 2)).toBe(4);
});

test("La división de 4 / 2 es 2", () => {
  expect(calculator.divide(4, 2)).toBe(2);
});
