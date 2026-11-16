function isLetter(char) {
  return /^[a-zA-Z]$/.test(char);
}

export default function caesarCipher(str, shift) {
  const normalizedShift = ((shift % 26) + 26) % 26;

  return str
    .split("")
    .map((char) => {
      if (!isLetter(char)) {
        return char;
      }

      const isUpperCase = char === char.toUpperCase();
      const baseCode = isUpperCase ? 65 : 97;

      const currentIndex = char.charCodeAt(0) - baseCode;

      const newIndex = (currentIndex + normalizedShift) % 26;

      return String.fromCharCode(baseCode + newIndex);
    })
    .join("");
}
