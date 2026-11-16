export default function analyzeArray(arra) {
  if (!arra || arra.length === 0) return null;

  const length = arra.length;

  const sum = arra.reduce(
    (acumulator, currentValue) => acumulator + currentValue,
    0,
  );
  const average = sum / length;

  const min = Math.min(...arra);
  const max = Math.max(...arra);

  return {
    average,
    min,
    max,
    length,
  };
}
