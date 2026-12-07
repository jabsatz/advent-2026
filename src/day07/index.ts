import run from "aocrunner"
import _ from "lodash"
import { Node, NodeGraph, Vector2 } from "../utils"

type InputLine = {
  key: string
  type: "direct" | "distance" | "between"
} & (
  | {
      type: "distance"
      distance: string
      point: string
    }
  | {
      type: "direct"
      position: string
    }
  | {
      type: "between"
      betweenA: string
      betweenB: string
    }
)

const parseInput = (rawInput: string) =>
  rawInput
    .split("\n")
    .reduce<Record<string | "SHOVEL", InputLine[]>>((obj, line) => {
      const match = line.match(
        /^(?<key>\S+) is ((?<distance>(\+|\-)\d+,(\+|\-)\d+) from (?<point>\S+)|(at (?<position>\d+,\d+))|between (?<betweenA>\S+) and (?<betweenB>\S+))$/,
      )
      if (!match?.groups) {
        throw new Error(`Can't parse line ${line}`)
      }
      const type = match.groups.position
        ? "direct"
        : match.groups.distance
        ? "distance"
        : "between"
      const inputLine = _.omitBy(
        { ...match.groups, type },
        _.isUndefined,
      ) as InputLine

      return {
        ...obj,
        [match.groups.key]: [...(obj[match.groups.key] ?? []), inputLine],
      }
    }, {})

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  const graph = new NodeGraph()

  graph.addNode("SHOVEL", input.SHOVEL[0])
  graph.breadthSearch(
    [graph.nodes["SHOVEL"]],
    ({ node, head, visited }) => {
      if (node.value.type === "distance") {
        graph.addNode(node.value.point, input[node.value.point][0])
        graph.addEdge(node.value.point, node.key, node.value.distance)
        return [graph.nodes[node.value.point]]
      }
      if (node.value.type === "between") {
        graph.addNode(node.value.betweenA, input[node.value.betweenA][0])
        graph.addEdge(node.value.betweenA, node.key, "between")
        graph.addNode(node.value.betweenB, input[node.value.betweenB][0])
        graph.addEdge(node.value.betweenB, node.key, "between")
        return [
          graph.nodes[node.value.betweenA],
          graph.nodes[node.value.betweenB],
        ]
      }

      return []
    },
    () => false,
  )

  graph.breadthSearch<{ key: string }>(
    Object.values(graph.nodes).filter((node) => node.value.type === "direct"),
    ({ node, head, visited }) => {
      if (node.value.position) {
        node.value.calculatedPosition = new Vector2(node.value.position)
      } else if (node.value.distance) {
        node.value.calculatedPosition = graph.nodes[
          node.value.point
        ].value.calculatedPosition.add(new Vector2(node.value.distance))
      } else if (node.value.betweenA) {
        const a = graph.nodes[node.value.betweenA].value.calculatedPosition
        const b = graph.nodes[node.value.betweenB].value.calculatedPosition
        if (a && b) {
          node.value.calculatedPosition = b.sub(a).mul(0.5).add(a)
        } else {
          return []
        }
      }
      return node.edges.map(({ to }) => ({ key: to }))
    },
    () => false,
  )

  return graph.nodes.SHOVEL.value.calculatedPosition.key
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  const graph = new NodeGraph()
  graph.addNode("X", { lines: input["X"] ?? [] })
  let iterations = 0
  graph.breadthSearch(
    [graph.nodes["X"]],
    ({ node, head, visited }) => {
      iterations++
      let queue: Node[] = []
      node.value.lines.forEach((line: InputLine) => {
        if (line.type === "direct") {
          node.value.calculatedPosition = new Vector2(line.position)
        } else if (line.type === "distance") {
          if (!graph.nodes[line.point]) {
            graph.addNode(line.point, { lines: input[line.point] ?? [] })
          }
          graph.addEdge(line.point, line.key, line.distance)
          queue.push(graph.nodes[line.point])
        } else if (line.type === "between") {
          if (!graph.nodes[line.betweenA]) {
            graph.addNode(line.betweenA, { lines: input[line.betweenA] ?? [] })
          }
          graph.addEdge(line.betweenA, node.key, {
            type: line.type,
            other: line.betweenB,
          })
          if (!graph.nodes[line.betweenB]) {
            graph.addNode(line.betweenB, { lines: input[line.betweenB] ?? [] })
          }
          graph.addEdge(line.betweenB, node.key, {
            type: line.type,
            other: line.betweenA,
          })
          queue.push(graph.nodes[line.betweenA])
          queue.push(graph.nodes[line.betweenB])
        }
      })
      graph.nodes[node.key] = node
      Object.entries(input).forEach(([key, lines]) =>
        lines.forEach((line) => {
          if (line.type === "distance" && line.point === node.key) {
            if (!graph.nodes[key]) {
              graph.addNode(key, { lines })
            }
            graph.addEdge(line.point, line.key, {
              type: "distance",
              distance: line.distance,
            })
            queue.push(graph.nodes[key])
          }
          if (
            line.type === "between" &&
            (line.betweenA === node.key || line.betweenB === node.key)
          ) {
            if (!graph.nodes[key]) {
              graph.addNode(key, { lines })
            }
            if (!graph.nodes[line.betweenA]) {
              graph.addNode(line.betweenA, {
                lines: input[line.betweenA] ?? [],
              })
            }
            graph.addEdge(line.betweenA, line.key, {
              type: line.type,
              other: line.betweenB,
            })
            if (!graph.nodes[line.betweenB]) {
              graph.addNode(line.betweenB, {
                lines: input[line.betweenB] ?? [],
              })
            }
            graph.addEdge(line.betweenB, line.key, {
              type: line.type,
              other: line.betweenA,
            })
            queue.push(graph.nodes[key])
            queue.push(
              line.betweenA === node.key
                ? graph.nodes[line.betweenB]
                : graph.nodes[line.betweenA],
            )
          }
        }),
      )

      return queue.filter((node) => !visited[node.key])
    },
    () => false,
  )
  // Object.entries(input).forEach(([key, lines]) => {
  //   graph.addNode(key, { lines })
  //   lines.forEach((line) => {
  //     if (line.type === "distance") {
  //       if (!graph.nodes[line.point]) {
  //         graph.addNode(line.point, { lines: input[line.point] ?? [] })
  //       }
  //       graph.addEdge(line.point, line.key, {
  //         type: line.type,
  //         distance: line.distance,
  //       })
  //     } else if (line.type === "between") {
  //       if (!graph.nodes[line.betweenA]) {
  //         graph.addNode(line.betweenA, { lines: input[line.betweenA] ?? [] })
  //       }
  //       graph.addEdge(line.betweenA, line.key, {
  //         type: line.type,
  //         other: line.betweenB,
  //       })
  //       if (!graph.nodes[line.betweenB]) {
  //         graph.addNode(line.betweenB, { lines: input[line.betweenB] ?? [] })
  //       }
  //       graph.addEdge(line.betweenB, line.key, {
  //         type: line.type,
  //         other: line.betweenA,
  //       })
  //     }
  //   })
  // })
  console.log(graph)

  graph.breadthSearch<{ key: string }>(
    Object.values(graph.nodes).filter((node) =>
      node.value.lines.some((line: InputLine) => line.type === "direct"),
    ),
    ({ node, head, visited }) => {
      iterations++
      node.value.lines.forEach((line: InputLine) => {
        if (node.value.calculatedPosition) return
        if (line.type === "direct") {
          node.value.calculatedPosition = new Vector2(line.position)
        } else if (line.type === "distance") {
          if (!graph.nodes[line.point].value.calculatedPosition) return
          node.value.calculatedPosition = graph.nodes[
            line.point
          ].value.calculatedPosition.add(new Vector2(line.distance))
          console.log(
            `Node ${node.key} calculated via line distance: ${node.value.calculatedPosition.key}`,
          )
        } else if (line.type === "between") {
          const a = graph.nodes[line.betweenA].value.calculatedPosition
          const b = graph.nodes[line.betweenB].value.calculatedPosition
          if (a && b) {
            node.value.calculatedPosition = b.sub(a).mul(0.5).add(a)
            console.log(
              `Node ${node.key} calculated via line between: ${node.value.calculatedPosition.key}`,
            )
          }
        }
      })
      node.edges.forEach((edge) => {
        if (node.value.calculatedPosition) return
        if (edge.value.type === "distance") {
          if (!graph.nodes[edge.to].value.calculatedPosition) return
          node.value.calculatedPosition = graph.nodes[
            edge.to
          ].value.calculatedPosition.sub(new Vector2(edge.value.distance))
          console.log(
            `Node ${node.key} calculated via edge distance: ${node.value.calculatedPosition.key}`,
          )
        } else if (edge.value.type === "between") {
          const a = graph.nodes[edge.to].value.calculatedPosition
          const b = graph.nodes[edge.value.other].value.calculatedPosition
          if (a && b) {
            node.value.calculatedPosition = a.sub(b).mul(2).add(b)
            console.log(
              `Node ${node.key} calculated via edge between:${node.value.calculatedPosition.key}`,
            )
          }
        }
      })
      graph.nodes[node.key] = node

      const downwardsQueue = node.value.lines.flatMap((line: InputLine) =>
        line.type === "distance"
          ? [{ key: line.point }]
          : line.type === "between"
          ? [{ key: line.betweenA }, { key: line.betweenB }]
          : [],
      )
      const upwardsQueue = node.edges.map(({ to }) => ({ key: to }))
      const fullQueue = [...downwardsQueue, ...upwardsQueue].filter(
        ({ key }) => !graph.nodes[key].value.calculatedPosition,
      )
      if (iterations > 9900) {
        console.log(node.key, fullQueue)
      }
      return fullQueue
    },
    ({ node, head, visited }) =>
      !!graph.nodes["X"].value.calculatedPosition || iterations > 10000,
    true,
  )

  console.log(
    Object.values(graph.nodes).filter(
      (node) =>
        node.value.calculatedPosition &&
        node.value.lines.some((line: InputLine) => line.type !== "direct"),
    ).length,
    Object.values(graph.nodes).filter((node) => node.value.calculatedPosition)
      .length,
    Object.values(graph.nodes).filter((node) => !node.value.calculatedPosition)
      .length,
  )
  // console.log(
  //   Object.values(graph.nodes).filter((node) => !node.value.calculatedPosition),
  //   Object.values(graph.nodes).filter((node) => node.value.calculatedPosition),
  // )

  return
}

run({
  part1: {
    tests: [
      {
        input: `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`,
        expected: "10185,13797",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      // {
      //   input: ``,
      //   expected: "",
      // },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
