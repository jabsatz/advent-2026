import chalk from "chalk"
import _ from "lodash"
import util from "util"
import { Vector2 } from "./Vector2"

export type Edge = {
  from: string
  to: string
  weight: number
  direction?: Vector2
}

export type Node = {
  key: string
  value?: any
  edges: Edge[]
}

export class NodeGraph {
  nodes: Record<string, Node>

  constructor() {
    this.nodes = {}
  }

  addNode(key: string, value?: any) {
    this.nodes[key] = { key, value, edges: [] }
  }

  addEdge(from: string, to: string, weight = 1) {
    if (!this.nodes[from]) {
      this.addNode(from)
    }
    this.nodes[from].edges.push({ from: from, to: to, weight })
  }

  addEdgeBidirectional(from: string, to: string, weight = 1) {
    this.addEdge(from, to, weight)
    this.addEdge(to, from, weight)
  }

  breadthSearch<T extends { key: string }>(
    initialQueue: T[],
    pushFn: (args: {
      node: Node
      head: T
      visited: Record<string, boolean>
    }) => T[],
    checkFn: (node: Node, head: T, visited: Record<string, boolean>) => boolean,
  ) {
    let queue = initialQueue
    const visited: Record<string, boolean> = {}
    while (queue.length > 0) {
      const head = queue.shift() as T
      const node = this.nodes[head.key]
      const result = checkFn(node, head, visited)
      if (result) return
      queue = [...queue, ...pushFn({ node, head, visited })]
      visited[node.key] = true
    }
  }

  [util.inspect.custom](depth: any, opts: any, inspect: any) {
    return (
      chalk.whiteBright("DirectedNodeGraph") +
      " {\n  " +
      Object.values(this.nodes)
        .map(
          (node) =>
            `${chalk.whiteBright(node.key)}${
              _.isUndefined(node.value) ? "" : `: (${inspect(node.value)})`
            }, ${chalk.whiteBright("edges")}: [${node.edges
              .map(
                (edge) => `${chalk.blue(edge.to)} (${inspect(edge.direction)})`,
              )
              .join(", ")}]`,
        )
        .join("\n  ") +
      "\n}"
    )
  }
}
