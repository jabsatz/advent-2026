import run from "aocrunner"
import { Chart2, Vector2 } from "../utils"

const parseInput = (rawInput: string) => new Chart2(rawInput)

const part1 = (rawInput: string) => {
  const chart = parseInput(rawInput)

  let squares = 0
  chart.forEachPosition((coords) => {
    if (chart.get(coords) === ".") return
    for (
      let i = 1;
      coords.x + i < chart.endBoundaries.x + 1 &&
      coords.y + i < chart.endBoundaries.y + 1;
      i++
    ) {
      if (
        chart.get(new Vector2(coords.x + i, coords.y)) === "#" &&
        chart.get(new Vector2(coords.x + i, coords.y + i)) === "#" &&
        chart.get(new Vector2(coords.x, coords.y + i)) === "#"
      ) {
        squares++
      }
    }
  })

  return squares
}

const part2 = (rawInput: string) => {
  const chart = parseInput(rawInput)

  let squares = 0
  chart.forEachPosition((coords) => {
    if (chart.get(coords) === ".") return
    for (let i = 1; coords.x + i < chart.endBoundaries.x + 1; i++) {
      let corners = [
        new Vector2(coords.x + i, coords.y),
        new Vector2(coords.x + i, coords.y + i),
        new Vector2(coords.x, coords.y + i),
      ]
      if (
        corners.every(
          (corner) => chart.isInChart(corner) && chart.get(corner) === "#",
        )
      ) {
        // chart.log((coords2) =>
        //   corners.some(
        //     (corner) => coords2.equals(coords) || corner.equals(coords2),
        //   ),
        // )
        squares++
      }
      for (let j = 1; coords.y + j < chart.endBoundaries.y + 1; j++) {
        if (
          coords.y + j - i > chart.endBoundaries.y ||
          coords.x + i + j > chart.endBoundaries.x ||
          coords.y - i < 0
        ) {
          continue
        }
        let corners = [
          coords.add(new Vector2(i, j)),
          coords.add(new Vector2(i + j, j - i)),
          coords.add(new Vector2(j, -i)),
        ]
        if (corners.every((corner) => chart.get(corner) === "#")) {
          // chart.log((coords2) =>
          //   corners.some(
          //     (corner) => coords2.equals(coords) || corner.equals(coords2),
          //   ),
          // )
          squares++
        }
      }
    }
  })

  return squares
}

run({
  part1: {
    tests: [
      {
        input: `#...#
.....
.....
.....
#...#`,
        expected: 1,
      },
      {
        input: `#.###
.##.#
##.##
.#.#.
.##.#`,
        expected: 1,
      },
      {
        input: `.##..
.##.#
.....
#.##.
..##.`,
        expected: 2,
      },
      {
        input: `#####
#####
#####
#####
#####
`,
        expected: 30,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `.#...
....#
.....
#....
...#.`,
        expected: 1,
      },
      {
        input: `..#..
.....
#...#
.....
..#..`,
        expected: 1,
      },
      {
        input: `....#..
.......
#......
.......
......#
.......
..#....`,
        expected: 1,
      },
      {
        input: `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
        expected: 6,
      },
      {
        input: `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
        expected: 6,
      },
      {
        input: `#.###
.##.#
##.##
.#.#.
.##.#`,
        expected: 5,
      },
      {
        input: `#######
#######
#######
#######
#######
#######
#######`,
        expected: 196,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
