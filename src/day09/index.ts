import run from "aocrunner"
import { Chart2, NodeGraph, Vector2 } from "../utils"

type TileEntry = {
  key: string
  timeToPrint: number
  connectsTo: Vector2[]
}

const tileData: Record<string, TileEntry> = {
  "|": { key: "|", timeToPrint: 2, connectsTo: [Vector2.UP, Vector2.DOWN] },
  "-": { key: "-", timeToPrint: 3, connectsTo: [Vector2.LEFT, Vector2.RIGHT] },
  F: { key: "F", timeToPrint: 5, connectsTo: [Vector2.RIGHT, Vector2.DOWN] },
  "7": { key: "7", timeToPrint: 7, connectsTo: [Vector2.LEFT, Vector2.DOWN] },
  L: { key: "L", timeToPrint: 11, connectsTo: [Vector2.UP, Vector2.RIGHT] },
  J: { key: "J", timeToPrint: 13, connectsTo: [Vector2.UP, Vector2.LEFT] },
}

const tiles = Object.values(tileData)

const fillInitialChart = (rawInput: string) => {
  const chart = parseInput(rawInput)

  let printed = true
  while (printed) {
    let calculatedPositions = 0
    printed = false
    chart.forEachPosition((coords) => {
      const tile = chart.get(coords)
      if (tile !== ".") return
      let forced: TileEntry | null = null
      const possibleTiles = tiles.filter((possibleTile) => {
        let fixed = 0
        const validDirections = possibleTile.connectsTo.filter(
          (directionToCheck) => {
            const positionToCheck = coords.add(directionToCheck)
            if (!chart.isInChart(positionToCheck)) return false
            const adjacentTile = chart.get(positionToCheck)
            if (adjacentTile === "#") return false
            if (adjacentTile === ".") return true
            if (
              tileData[adjacentTile].connectsTo.some(
                (adjacentDirectionsToCheck) =>
                  adjacentDirectionsToCheck.equals(directionToCheck.opposite()),
              )
            ) {
              fixed += 1
              return true
            }
            return false
          },
        )
        if (fixed == 2) {
          forced = possibleTile
        }
        return validDirections.length === 2
      })
      if (possibleTiles.length === 1) {
        forced = possibleTiles[0]
      }
      if (forced !== null) {
        // console.log(forced.key, coords)
        printed = true
        calculatedPositions++
        chart.set(coords, forced.key)
      }
    })
  }
  return chart
}

const getTimeToPrint = (chart: Chart2) => {
  let timeToPrint = 0

  chart.forEachPosition((coords) => {
    const tile = chart.get(coords)
    if ([".", "#"].includes(tile)) return
    const result = tileData[tile].timeToPrint * (1 + coords.y + coords.x * 1000)
    timeToPrint += result
  })

  chart.log((coords) => chart.get(coords) === ".")

  return timeToPrint
}

const parseInput = (rawInput: string) => new Chart2(rawInput)

const part1 = (rawInput: string) => {
  const chart = fillInitialChart(rawInput)

  return getTimeToPrint(chart)
}

type QueueEntry = {
  key: string
  prev: { key: string; tile: string }[]
}

const part2 = (rawInput: string) => {
  const chart = fillInitialChart(rawInput)

  let path = [Vector2.ZERO.key, Vector2.RIGHT.key]

  for (let i = 1; path.length < 10; i++) {
    console.log(path, i)
    const key = path[i]
    const coords = new Vector2(key)
    const tile = chart.get(coords)
    const tileEntry = tileData[tile]
    if (tile !== ".") {
      const direction = tileEntry.connectsTo.find(
        (direction) => !path.includes(coords.add(direction).key),
      )
      if (!direction) break
      path.push(coords.add(direction).key)
      continue
    } else {
      let queue: QueueEntry[] = [
        {
          key,
          prev: [
            { key: path[i - 1], tile: chart.get(new Vector2(path[i - 1])) },
          ],
        },
      ]
      while (queue.length > 0) {
        const head = queue.shift() as QueueEntry
        const coords = new Vector2(head.key)
        if (chart.get(coords) !== ".") {
          // TODO: need to follow the path and check if it repeats, fml
          console.log(head)
          head.prev.forEach(({ key, tile }) => {
            chart.set(new Vector2(key), tile)
            path.push(key)
          })
          break
        }
        const possibleTiles = tiles.filter((tileEntry) =>
          tileEntry.connectsTo.some((direction) => {
            const target = coords.add(direction)
            if (
              path.includes(target.key) ||
              head.prev.some(({ key }) => key === target.key) ||
              !chart.isInChart(target)
            ) {
              return false
            }
            const targetTile = chart.get(target)

            return (
              targetTile !== "#" &&
              (targetTile === "." ||
                tileData[targetTile].connectsTo.some(
                  (direction) => target.add(direction).key === coords.key,
                ))
            )
          }),
        )
        queue = [
          ...queue,
          ...possibleTiles.map((tileEntry) => {
            const direction = tileEntry.connectsTo.find(
              (direction) =>
                direction.add(coords).key !==
                head.prev[head.prev.length - 1].key,
            )
            if (!direction) {
              throw new Error("what")
            }
            return {
              key: coords.add(direction).key,
              prev: [{ key: head.key, tile: tileEntry.key }, ...head.prev],
            }
          }),
        ]
      }
    }
  }

  console.log(path)

  return getTimeToPrint(chart)
}

run({
  part1: {
    tests: [
      {
        input: `...#..
......
F...F.
L..7..
......
...#..`,
        expected: 290521,
      },
      {
        input: `F-7
|#|
L-J`,
        expected: 50104,
      },
      {
        input: `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`,
        expected: 1853455,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `...#..
......
F...F.
L..7..
......
...#..`,
        expected: 662985,
      },
      {
        input: `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`,
        expected: 2663193,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: true,
})
