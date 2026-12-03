import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput.split('\n').map(n => Number(n))

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  const count = input.reduce((prev: Record<number, number>, curr) => {
    if (!prev[curr]) {
      prev[curr] = 1
    } else {
      prev[curr]++
    }
    return prev
  }, {})

  const ordered = Object.entries(count).sort(([_, a], [__, b]) => a < b ? 1 : -1)

  return Number(ordered[0][0]) * Number(ordered[1][0]) * Number(ordered[2][0])
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  const count = input.reduce((prev: Record<number, number>, curr) => {
    if (!prev[curr]) {
      prev[curr] = 1
    } else {
      prev[curr]++
    }
    return prev
  }, {})

  const ordered = Object.entries(count).sort(([_, a], [__, b]) => a > b ? 1 : -1)

  return Number(ordered[0][0]) * Number(ordered[1][0]) * Number(ordered[2][0])
}

run({
  part1: {
    tests: [
      // {
      //   input: ``,
      //   expected: "",
      // },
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
