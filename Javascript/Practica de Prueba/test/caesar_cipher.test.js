import caesarCipher from "../caesar_cipher.js";

test("desplaza las letras correctamente manteniendo el abecedario", () => {
  expect(caesarCipher("abc", 3)).toBe("def");
});

test("maneja el envoltorio de la z a la a", () => {
  expect(caesarCipher("xyz", 3)).toBe("abc");
});

test("respeta las mayúsculas y minúsculas", () => {
  expect(caesarCipher("HeLLo", 3)).toBe("KhOOr");
});

test("deja intactos los espacios, comas y puntuación", () => {
  expect(caesarCipher("Hello, World!", 3)).toBe("Khoor, Zruog!");
});
