import run from "aocrunner"
import _ from "lodash"
import { Node, NodeGraph, Vector2 } from "../utils"

type InputLine = {
  key: string
  equation: string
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

// midpoint = A -> X -> B
// lastpoint = A -> B -> X

const parseInputLine = (line: string) => {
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
  const equation =
    type === "direct"
      ? match.groups.position
      : type === "distance"
      ? `${match.groups.point} + ${match.groups.distance}`
      : `${match.groups.betweenA} ^ ${match.groups.betweenB}`
  const inputLine = _.omitBy(
    { ...match.groups, type, equation },
    _.isUndefined,
  ) as InputLine

  return inputLine
}

const parseInput = (rawInput: string) =>
  rawInput.split("\n").reduce<Record<string, InputLine[]>>((obj, line) => {
    const inputLine = parseInputLine(line)

    return {
      ...obj,
      [inputLine.key]: [...(obj[inputLine.key] ?? []), inputLine],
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

  const target = "X"

  console.log(
    Object.values(input).map((lines) =>
      lines.map((line) => `${line.key} = ${line.equation}`),
    ),
  )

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
      {
        input: `KDQ is between JRK and JNNTK
KDQ is between X and JNNTK
JRK is at 4,6`,
        expected: "4,6",
      },
      {
        input: `A is at 10,20
A is +2,-4 from B
M is at 6,30
M is between B and D
P is between D and Q
P is between E and Q
U is between E and V
U is between W and Y
Z is between Y and K
Z is between V and K
W is +3,+3 from X`,
        expected: "1,33",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
