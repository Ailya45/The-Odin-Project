import { reverseString } from "../reverse_string.js";

test("Devuelve la cadena invertida", () => {
  expect(reverseString("Hola")).toBe("aloH");
});
