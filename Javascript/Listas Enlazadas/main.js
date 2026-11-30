import LinkedList from "./linkedList.js";

const linkedList = new LinkedList();

console.log(linkedList.head());
console.log(linkedList.size());
console.log(linkedList.tail());

linkedList.append("dog");
linkedList.append("turtle");
linkedList.append("cat");

console.log(linkedList.toString());

linkedList.prepend("bird");
console.log(linkedList.toString());

linkedList.insertAt(0, "fish", "cow");

console.log(linkedList.toString());

linkedList.removeAt(3);

console.log(linkedList.toString());
