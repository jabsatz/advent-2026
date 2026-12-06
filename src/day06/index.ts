import run from "aocrunner"
import { Chart2, Node, NodeGraph, Vector2 } from "../utils"

const parseInput = (rawInput: string) => {
  const graph = new NodeGraph()
  rawInput.split("\n").forEach((line) => {
    const [source, rawDest] = line.split("-")
    const dest = rawDest.split(",")
    if (!graph.nodes[source]) {
      graph.addNode(source)
    }
    dest.forEach((node) => {
      if (!graph.nodes[node]) {
        graph.addNode(node)
      }
      graph.addEdgeBidirectional(source, node)
    })
  })
  return graph
}

const buildChart = (graph: NodeGraph, orientation = 0) => {
  const initialCorner = Object.values(graph.nodes).filter(
    (node) => node.edges.length === 2,
  )[orientation]

  let chart = new Chart2()
  let investigatingDirection = Vector2.RIGHT

  graph.breadthSearch(
    [initialCorner],
    ({ node, head, visited }) => {
      if (Object.values(visited).length === 0) {
        graph.nodes[head.key] = {
          ...head,
          value: Vector2.ZERO,
          edges: [
            { ...head.edges[0], direction: Vector2.RIGHT },
            { ...head.edges[1] },
          ],
        }
        graph.nodes[head.edges[0].to] = {
          ...graph.nodes[head.edges[0].to],
          value: new Vector2(1, 0),
          edges: graph.nodes[head.edges[0].to].edges.map((edge) =>
            edge.to === head.key ? { ...edge, direction: Vector2.LEFT } : edge,
          ),
        }
        chart.set(Vector2.ZERO, head.key)
        return [graph.nodes[head.edges[0].to]]
      }

      let nextNode: Node | null = null
      chart.set(head.value, head.key)

      head.edges.forEach((edge, i) => {
        if (edge.direction) {
          return
        }

        const edgeNode = graph.nodes[edge.to]

        let targetDirection: Vector2
        if (edgeNode.value) {
          targetDirection = edgeNode.value.sub(head.value)
        } else if (edgeNode.edges.length === 4 || head.edges.length === 2) {
          targetDirection = investigatingDirection.rotated90()
        } else {
          targetDirection = investigatingDirection
        }

        graph.nodes[edge.to] = {
          ...edgeNode,
          value: head.value.add(targetDirection),
          edges: edgeNode.edges.map((edge2) =>
            edge2.to === head.key
              ? { ...edge2, direction: targetDirection.opposite() }
              : edge2,
          ),
        }

        if (
          targetDirection.equals(investigatingDirection) &&
          !visited[edge.to]
        ) {
          nextNode = graph.nodes[edge.to]
        }
        if (
          head.edges.length === 2 ||
          (!targetDirection.equals(investigatingDirection) &&
            head.edges.every(
              (edge2) => edge2.to === edge.to || visited[edge2.to],
            ))
        ) {
          investigatingDirection = investigatingDirection.rotated90()
          nextNode = graph.nodes[edge.to]
        }
        node.edges[i].direction = targetDirection
      })

      if (!nextNode) {
        return []
      }

      return [nextNode]
    },
    () => false,
  )
  return chart
}

const part1 = (rawInput: string) => {
  const graph = parseInput(rawInput)

  const chart = buildChart(graph)

  return Number(
    chart.get(
      new Vector2(chart.endBoundaries.x / 2, chart.endBoundaries.y / 2),
    ),
  )
}

const part2 = (rawInput: string) => {
  const coordinates: Record<string, Vector2> = {
    1: new Vector2(47, 30),
    2: new Vector2(29, 59),
    3: new Vector2(56, 35),
  }

  for (let i = 0; i < 4; i++) {
    const graph = parseInput(rawInput)
    const chart = buildChart(graph, i)

    let orientationDict: Record<string, Vector2> = {}

    chart.forEachPosition((coords) => {
      const key = chart.get(coords)
      if (["1", "2", "3", "2026"].includes(key)) {
        orientationDict[key] = coords
      }
    })

    let diff = Vector2.ZERO
    let valid = true

    for (let key in coordinates) {
      if (diff.equals(Vector2.ZERO)) {
        diff = coordinates[key].sub(orientationDict[key])
      } else if (!diff.equals(coordinates[key].sub(orientationDict[key]))) {
        valid = false
      }
    }

    if (valid === true) {
      const result = diff.add(orientationDict["2026"])
      return `${result.x},${result.y}`
    }
  }

  return
}

run({
  part1: {
    tests: [
      {
        input: `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`,
        expected: 6,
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
