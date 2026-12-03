class Node {
  constructor(data, left = null, right = null) {
    this.data = data;
    this.left = left;
    this.right = right;
  }
}

export const prettyPrint = (node, prefix = "", isLeft = true) => {
  if (node === null || node === undefined) {
    return;
  }
  prettyPrint(node.right, `${prefix}${isLeft ? "│   " : "    "}`, false);
  console.log(`${prefix}${isLeft ? "└── " : "┌── "}${node.data}`);
  prettyPrint(node.left, `${prefix}${isLeft ? "    " : "│   "}`, true);
};

export class Tree {
  constructor(array = []) {
    this.root = this.#buildTree(array);
  }

  #buildTree(array) {
    const uniqueSort = [...new Set(array)].sort((a, b) => a - b);

    const buildRecursive = (start, end) => {
      if (start > end) return null;

      const mid = Math.floor((start + end) / 2);
      const node = new Node(uniqueSort[mid]);
      node.left = buildRecursive(start, mid - 1);
      node.right = buildRecursive(mid + 1, end);
      return node;
    };
    return buildRecursive(0, uniqueSort.length - 1);
  }

  include(value) {
    let current = this.root;
    while (current != null) {
      if (current.data === value) return true;
      current = value < current.data ? current.left : current.right;
    }
    return false;
  }

  insert(value) {
    const insertNode = (node, value) => {
      if (node === null) return new Node(value);
      if (value === node.data) return node;
      if (value < node.data) {
        node.left = insertNode(node.left, value);
      } else {
        node.right = insertNode(node.right, value);
      }
      return node;
    };
    this.root = insertNode(this.root, value);
  }

  deleteItem(value) {
    const getMinNode = (node) => {
      let current = node;
      while (current.left !== null) {
        current = current.left;
      }
      return current;
    };
    const deleteNode = (node, value) => {
      if (node === null) return node;
      if (value < node.data) {
        node.left = deleteNode(node.left, value);
      } else if (value > node.data) {
        node.right = deleteNode(node.right, value);
      } else {
        if (node.left === null) {
          return node.right;
        }
        if (node.right === null) {
          return node.left;
        }

        const succesor = getMinNode(node.right);
        node.data = succesor.data;
        node.right = deleteNode(node.right, succesor.data);
      }
      return node;
    };
    this.root = deleteNode(this.root, value);
  }

  levelOrderForEach(callback) {
    if (callback === "function") {
      throw new Error("A callback function is required");
    }

    const queue = [this.root];

    while (queue.length > 0) {
      const node = queue.shift();
      callback(node.data);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }
  inOrderForEach(callback) {
    if (callback === "function") {
      throw new Error("A callback function is required");
    }
    const traverse = (node) => {
      if (node === null) return;
      traverse(node.left);
      callback(node.data);
      traverse(node.right);
    };
    traverse(this.root);
  }

  preOrderForEach(callback) {
    if (callback === "function") {
      throw new Error("A callback function is required");
    }
    const traverse = (node) => {
      if (node === null) return;
      callback(node.data);
      traverse(node.left);
      traverse(node.right);
    };
    traverse(this.root);
  }

  postOrderForEach(callback) {
    if (callback === "function") {
      throw new Error("A callback function is required");
    }
    const traverse = (node) => {
      if (node === null) return;
      traverse(node.left);
      traverse(node.right);
      callback(node.data);
    };
    traverse(this.root);
  }

  #findNode(value) {
    let current = this.root;
    while (current !== null) {
      if (value === current.data) {
        return current;
      }
      current = value < current.data ? current.left : current.right;
    }
    return null;
  }

  #nodeHeight(node) {
    if (node === null) {
      return -1;
    }
    return (
      1 + Math.max(this.#nodeHeight(node.left), this.#nodeHeight(node.right))
    );
  }

  height(value) {
    const target = this.#findNode(value);
    if (target === null) {
      return undefined;
    }
    return this.#nodeHeight(target);
  }

  depth(value) {
    const current = this.root;
    const edge = 0;

    while (current != null) {
      if (value === current.data) {
        return edge;
      }
      current = value < current.data ? current.left : current.right;
      edge++;
    }
    return undefined;
  }

  isBalanced() {
    const checkNode = (node) => {
      if (node === null) {
        return { balanced: true, height: -1 };
      }
      const left = checkNode(node.left);
      if (!left.balanced) {
        return { balanced: false, height: 0 };
      }

      const right = checkNode(node.right);
      if (!right.balanced) {
        return { balanced: false, height: 0 };
      }
      const isCurrentBalanced = Math.abs(left.height - right.height) <= 1;
      const currentHeight = Math.max(left.height, right.height) + 1;

      return {
        balanced: isCurrentBalanced,
        height: currentHeight,
      };
    };
    return checkNode(this.root).balanced;
  }

  rebalance() {
    const values = [];
    this.inOrderForEach((value) => values.push(value));
    this.root = this.#buildTree(values);
  }
}
