import { Tree, prettyPrint } from "./binaryTree.js";

const tree = new Tree([1, 7, 4, 23, 8, 9, 4, 3, 5, 7, 9, 67, 6345, 324]);

console.log("--- Árbol inicial ---");
prettyPrint(tree.root);

console.log("includes 23:", tree.include(23)); // true
console.log("includes 100:", tree.include(100)); // false

// 2. insert (nuevo valor y duplicado)
tree.insert(20);
tree.insert(23); // duplicado: no debe cambiar el árbol

console.log("\n--- Tras insertar 20 (y probar duplicado 23) ---");
prettyPrint(tree.root);
console.log("includes 20:", tree.include(20)); // true

// 3. deleteItem: hoja (1), un hijo (324 tras borrar 6345), dos hijos (8 o 4)
tree.deleteItem(1); // hoja
console.log("\n--- Tras borrar hoja 1 ---");
prettyPrint(tree.root);

tree.deleteItem(6345); // deja a 324 con un solo hijo? 6345 es hoja, probemos borrar 324 o 67
tree.deleteItem(67); // tiene hijos 9 y 324 -> dos hijos
console.log("\n--- Tras borrar nodo con dos hijos (67) ---");
prettyPrint(tree.root);
console.log("includes 67:", tree.include(67)); // false
console.log("includes 324:", tree.include(324)); // true
