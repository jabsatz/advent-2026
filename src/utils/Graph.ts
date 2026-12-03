import chalk from "chalk";
import _ from "lodash";
import util from "util";

export type Edge = {
  from: string;
  to: string;
  weight: number;
};

export type Node = {
  key: string;
  value?: any;
  edges: Edge[];
};

export class DirectedNodeGraph {
  nodes: Record<string, Node>;

  constructor() {
    this.nodes = {};
  }

  addNode(key: string, value?: any) {
    this.nodes[key] = { key, value, edges: [] };
  }

  addEdge(from: string, to: string, weight = 1) {
    if (!this.nodes[from]) {
      this.addNode(from);
    }
    this.nodes[from].edges.push({ from: from, to: to, weight });
  }

  breadthSearch<T extends { key: string }>(
    initialQueue: T[],
    pushFn: (args: {
      node: Node;
      head: T;
      visited: Record<string, any>;
    }) => T[],
    checkFn: (node: Node, head: T) => boolean,
  ) {
    let queue = initialQueue;
    const visited: Record<string, any> = {};
    while (queue.length > 0) {
      const head = queue.shift() as T;
      const node = this.nodes[head.key];
      const result = checkFn(node, head);
      if (result) return;
      queue = [...queue, ...pushFn({ node, head, visited })];
      visited[node.key] = true;
    }
  }

  [util.inspect.custom]() {
    return (
      chalk.whiteBright("DirectedNodeGraph") +
      " {\n  " +
      Object.values(this.nodes)
        .map(
          (node) =>
            `${chalk.whiteBright(node.key)}${
              _.isUndefined(node.value) ? "" : `: (${node.value})`
            }, ${chalk.whiteBright("edges")}: [${node.edges
              .map((edge) => `${chalk.blue(edge.to)} (${edge.weight})`)
              .join(", ")}]`,
        )
        .join("\n  ") +
      "\n}"
    );
  }
}
