import { HashMap } from "./hashMap.js";

const testHashMap = new HashMap();

testHashMap.set("apple", "red");
testHashMap.set("banana", "yellow");
testHashMap.set("carrot", "orange");
testHashMap.set("dog", "brown");
testHashMap.set("elephant", "gray");
testHashMap.set("frog", "green");
testHashMap.set("grape", "purple");
testHashMap.set("hat", "black");
testHashMap.set("ice cream", "white");
testHashMap.set("jacket", "blue");
testHashMap.set("kite", "pink");
testHashMap.set("lion", "golden");

testHashMap.set("moon", "silver");

testHashMap.set("frog", "lime");
testHashMap.set("moon", "bright silver");

console.log("get frog:", testHashMap.get("frog")); // 'lime'
console.log("get moon:", testHashMap.get("moon")); // 'bright silver'
console.log("length tras sobrescribir:", testHashMap.length()); // 13
console.log("capacity tras sobrescribir:", testHashMap.capacity); // 32

console.log("has carrot: ", testHashMap.has("carrot"));
console.log("has unknown: ", testHashMap.has("unknown"));

console.log("keys: ", testHashMap.keys());
console.log("values: ", testHashMap.values());
console.log("entries: ", testHashMap.entries());

console.log("remove dog:", testHashMap.remove("dog"));
console.log("remove dog de nuevo:", testHashMap.remove("dog"));
console.log("length tras remover dog:", testHashMap.length());

testHashMap.clear();
console.log("length tras clear:", testHashMap.length());
console.log("capacity tras clear:", testHashMap.entries());
