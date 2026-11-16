import { capitalize } from "../capitalize.js";

test("devuelve la cadena con la primera letra en mayúscula", () => {
  expect(capitalize("hola")).toBe("Hola");
});

test("funciona incluso si la primera letra ya es mayúscula", () => {
  expect(capitalize("Mundo")).toBe("Mundo");
});
