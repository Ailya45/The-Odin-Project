import { Tree, prettyPrint } from "./binaryTree.js";

function randomArray(length = 15, max = 100) {
  return Array.from({ length }, () => Math.floor(Math.random() * max));
}

function printTraversals(tree) {
  const level = [];
  const pre = [];
  const post = [];
  const inOrder = [];

  tree.levelOrderForEach((v) => level.push(v));
  tree.preOrderForEach((v) => pre.push(v));
  tree.postOrderForEach((v) => post.push(v));
  tree.inOrderForEach((v) => inOrder.push(v));

  console.log("Level-order:", level.join(", "));
  console.log("Pre-order:  ", pre.join(", "));
  console.log("Post-order: ", post.join(", "));
  console.log("In-order:   ", inOrder.join(", "));
}

const tree = new Tree(randomArray(15, 100));
prettyPrint(tree.root);

console.log("¿Está equilibrado al inicio?:", tree.isBalanced());
printTraversals(tree);

// Desequilibrar agregando valores > 100 (tienden a irse a la derecha)
for (const num of [120, 145, 170, 190, 210, 250]) {
  tree.insert(num);
}

console.log("\n--- Tras insertar valores > 100 ---");
prettyPrint(tree.root);
console.log("¿Está equilibrado tras insertar > 100?:", tree.isBalanced());

// Reequilibrar y verificar de nuevo
tree.rebalance();
console.log("\n--- Tras rebalance() ---");
prettyPrint(tree.root);
console.log("¿Está equilibrado tras rebalance()?:", tree.isBalanced());
printTraversals(tree);
