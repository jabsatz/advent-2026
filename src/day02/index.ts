import run from "aocrunner"

const key = "roygbv"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  let distance = 0;
  let position = "r"

  for (let i = 0; i < input.length; i++) {
    const order = input[i]
    if (position === order) {
      distance += key.length
    } else if (key.indexOf(position) > key.indexOf(order)) {
      distance += key.length - key.indexOf(position) + key.indexOf(order)
    } else {
      distance += key.indexOf(order) - key.indexOf(position)
    }
    position = order
  }

  return distance
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  const distanceKey = 'rvbgyo'

  const newInput = input.split('').sort((a, b) => {
    if (distanceKey.indexOf(a) < distanceKey.indexOf(b)) {
      return -1
    }
    if (distanceKey.indexOf(b) < distanceKey.indexOf(a)) {
      return 1
    }
    return 0
  }).join('')

  return part1(newInput)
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
