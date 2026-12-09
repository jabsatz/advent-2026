import run from "aocrunner"
import { Chart2, Vector2 } from "../utils"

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

const fillInitialChart = (rawInput: string) => {
  const chart = parseInput(rawInput)

  const NS_PER_SEC = 1e9
  const MS_PER_NS = 1e-6
  const time = process.hrtime()
  let printed = true
  let loops = 0
  let timeDiff = 0
  while (printed) {
    let calculatedPositions = 0
    printed = false
    loops++
    chart.forEachPosition((coords) => {
      const tile = chart.get(coords)
      if (tile !== ".") return
      let forced: TileEntry | null = null
      const possibleTiles = Object.values(tileData).filter((possibleTile) => {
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
    const diff = process.hrtime(time)
    const printedTime = (diff[0] * NS_PER_SEC + diff[1]) * MS_PER_NS - timeDiff
    console.log(
      `loop ${loops} calculated ${calculatedPositions} tiles, loop time: ${printedTime}ms`,
    )
    timeDiff += printedTime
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

  return timeToPrint
}

const parseInput = (rawInput: string) => new Chart2(rawInput)

const part1 = (rawInput: string) => {
  const chart = fillInitialChart(rawInput)

  return getTimeToPrint(chart)
}

const part2 = (rawInput: string) => {
  const chart = fillInitialChart(rawInput)

  chart.forEachPosition((coords) => {
    const tile = chart.get(coords)
    if (tile !== ".") return
  })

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
