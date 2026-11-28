function fibs(n) {
  const arra = [0, 1];

  if (n < 0) return [];
  if (n === 1) return [0];

  for (let i = 2; i < n; i++) {
    arra.push(arra[i - 1] + arra[i - 2]);
  }
  return arra;
}

function fibsRecursive(n) {
  console.log("This was printed recursively");
  if (n < 0) return [];
  if (n === 1) return [0];
  if (n === 2) return [0, 1];

  const arra = fibsRecursive(n - 1);
  arra.push(arra[arra.length - 1] + arra[arra.length - 2]);
  return arra;
}

console.log(fibsRecursive(8));

//console.log(fibs(10));
// [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
