export class Node {
  constructor(value = null, nextNode = null) {
    this.value = value;
    this.nextNode = nextNode;
  }
}

export default class LinkedList {
  constructor() {
    this.headNode = null;
    this.tailNode = null;
    this.length = 0;
  }

  append(value) {
    // Crea un nodo y colócalo al final; actualiza headNode, tailNode y length
    const newNode = new Node(value);
    if (!this.headNode) {
      this.headNode = newNode;
      this.tailNode = newNode;
      this.length++;
      return;
    }

    this.tailNode.nextNode = newNode;
    this.tailNode = newNode;
    this.length++;
  }

  prepend(value) {
    // Crea un nodo y colócalo al inicio; actualiza headNode, tailNode y length
    const newNode = new Node(value, this.headNode);

    this.headNode = newNode;
    if (!this.tailNode) {
      this.tailNode = newNode;
      return;
    }
    this.length++;
  }

  size() {
    return this.length;
  }

  head() {
    return this.headNode ? this.headNode.value : undefined;
  }

  tail() {
    return this.tailNode ? this.tailNode.value : undefined;
  }

  at(index) {
    // Recorre hasta index y devuelve node.value o undefined si está fuera de rango
    if (index < 0 || index >= this.length) return undefined;
    if (this.length === 0 || this.headNode === null) return undefined;

    let current = this.headNode;

    for (let i = 0; i < index; i++) {
      current = current.nextNode;
    }

    return current.value;
  }

  pop() {
    // Si está vacía, devuelve undefined; si no, extrae headNode, ajusta enlaces y devuelve su valor
    if (!this.headNode) return undefined;
    const poppedValue = this.headNode.value;

    this.headNode = this.headNode.nextNode;
    this.length--;
    if (!this.headNode) {
      this.tailNode = null;
    }
    return poppedValue;
  }

  contains(value) {
    // Recorre y devuelve true/false
    let current = this.headNode;

    while (current != null) {
      if (current.value === value) return true;
      current = current.nextNode;
    }
    return false;
  }

  findIndex(value) {
    // Devuelve el primer índice coincidente o -1
    let current = this.headNode;
    let index = 0;

    while (current != null) {
      if (current.value === value) return index;
      current = current.nextNode;
      index++;
    }
    return -1;
  }

  toString() {
    // Si está vacía devuelve ""; si no, "( val ) -> ( val ) -> null"
    if (!this.headNode) return "";

    let current = this.headNode;

    let output = "";

    while (current != null) {
      output += `( ${current.value} ) -> `;
      current = current.nextNode;
    }
    return `${output}null`;
  }

  insertAt(index, ...values) {
    // Valida 0 <= index <= this.length (si no, throw new RangeError)
    // Si values.length === 0, no hace cambios
    // Enlaza los nuevos nodos respetando el orden de values y actualizando punteros

    if (index < 0 || index > this.length)
      throw new RangeError("Index out of bounds");
    if (values.length === 0) return;

    let firstNew = new Node(values[0]);
    let lastNew = firstNew;

    for (let i = 1; i < values.length; i++) {
      lastNew.nextNode = new Node(values[i]);
      lastNew = lastNew.nextNode;
    }

    if (index === 0) {
      lastNew.nextNode = this.headNode;
      this.headNode = firstNew;
      if (!this.tailNode) {
        this.tailNode = lastNew;
      }
    } else if (index === this.length) {
      this.tailNode.nextNode = firstNew;
      this.tailNode = lastNew;
    } else {
      let prev = this.headNode;
      for (let i = 0; i < index - 1; i++) {
        prev = prev.nextNode;
      }
      lastNew.nextNode = prev.nextNode;
      prev.nextNode = firstNew;
    }
    this.length += values.length;
  }

  removeAt(index) {
    // Valida 0 <= index < this.length (si no, throw new RangeError)
    // Desenlaza el nodo en index y actualiza headNode/tailNode/length si corresponde
    if (index < 0 || index >= this.length)
      throw new RangeError("Index out of bounds");

    if (index === 0) {
      this.headNode = this.headNode.nextNode;
      this.length--;
      if (!this.headNode) {
        this.tailNode = null;
      }
      return;
    }
    let prev = this.headNode;
    for (let i = 0; i < index - 1; i++) {
      prev = prev.nextNode;
    }
    let targetNode = prev.nextNode;
    prev.nextNode = targetNode.nextNode;
    this.length--;

    if (index === this.length - 1) {
      this.tailNode = prev;
    }
    this.length--;
  }
}
