import { HashSet } from "./hashSet.js";
const hashSetTest = new HashSet();

hashSetTest.set("apple");
hashSetTest.set("banana");
hashSetTest.set("carrot");
hashSetTest.set("dog");
hashSetTest.set("elephant");
hashSetTest.set("frog");
hashSetTest.set("grape");
hashSetTest.set("hat");
hashSetTest.set("ice cream");
hashSetTest.set("jacket");
hashSetTest.set("kite");
hashSetTest.set("lion");

console.log("length tras 12 claves:", hashSetTest.length()); // 12
console.log("capacity tras 12 claves:", hashSetTest.capacity); // 16

// Intentar insertar claves ya existentes no debe aumentar length ni capacity
hashSetTest.set("apple");
hashSetTest.set("lion");

console.log("length tras duplicados:", hashSetTest.length()); // 12
console.log("capacity tras duplicados:", hashSetTest.capacity); // 16

// Insertar la 13.ª clave supera 0.75 y duplica la capacidad a 32
hashSetTest.set("moon");

console.log("length tras moon:", hashSetTest.length()); // 13
console.log("capacity tras moon:", hashSetTest.capacity); // 32

console.log("has frog:", hashSetTest.has("frog")); // true
console.log("has unknown:", hashSetTest.has("unknown")); // false
console.log("remove dog:", hashSetTest.remove("dog")); // true
console.log("remove dog de nuevo:", hashSetTest.remove("dog")); // false
console.log("length tras borrar dog:", hashSetTest.length()); // 12
console.log("keys:", hashSetTest.keys());

hashSetTest.clear();
console.log("length tras clear:", hashSetTest.length()); // 0
console.log("keys tras clear:", hashSetTest.keys()); // []
