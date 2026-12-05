import run from "aocrunner"

type Operation = (
  screen: number,
  operandOne: string,
  operandTwo: string,
) => number

const operations: Record<string, Operation> = {
  add: (screen, operandOne, operandTwo) => Number(`${screen}` + operandOne),
  "*": (screen, operandOne, operandTwo) => screen * Number(operandOne),
  "/": (screen, operandOne, operandTwo) =>
    Math.floor(screen / Number(operandOne)),
  "->": (screen, operandOne, operandTwo) =>
    Number(`${screen}`.replaceAll(operandOne, operandTwo)),
  bksp: (screen, operandOne, operandTwo) =>
    Number(`${screen}`.substring(0, `${screen}`.length - 1)),
  oct: (screen, operandOne, operandTwo) => Number(screen.toString(8)),
}

const parseInput = (rawInput: string) => rawInput.split(` `)

const applyButton = (button: string, screen: number) => {
  const match = button.match(
    /\[(?<operation>bksp|oct)|((?<operandOne>\d)(?<operation>->)(?<operandTwo>\d))|((?<operation>\*|\/)?(?<operandOne>\d))\]/,
  )
  if (!match?.groups) {
    throw new Error(`Can't parse button ${button}`)
  }
  const { operation = "add", operandOne, operandTwo } = match.groups
  return operations[operation](screen, operandOne, operandTwo)
}

const part1 = (rawInput: string) => {
  const buttons = parseInput(rawInput)

  let results: Record<number, string[]> = {
    0: [],
  }

  for (let i = 0; i < 3; i++) {
    buttons.forEach((button) => {
      Object.entries(results).forEach(([screen, sequence]) => {
        if (sequence.length !== i) return
        const result = applyButton(button, Number(screen))
        if (!results[result]) {
          results[result] = [...sequence, button]
        }
      })
    })
  }

  return Object.keys(results).reduce((prev, curr) => prev + Number(curr), 0)
}

const part2 = (rawInput: string) => {
  const buttons = parseInput(rawInput)

  let results: Record<number, { sequence: string[]; explored: string[] }> = {
    0: { sequence: [], explored: [] },
  }

  while (
    Object.values(results).some(
      ({ explored }) => explored.length < buttons.length,
    )
  ) {
    buttons.forEach((button) => {
      Object.entries(results).forEach(([screen, { sequence, explored }]) => {
        if (explored.includes(button)) return
        const result = applyButton(button, Number(screen))
        if (result < 10_000 && !results[result]) {
          results[result] = { sequence: [...sequence, button], explored: [] }
        }
        results[Number(screen)] = {
          ...results[Number(screen)],
          explored: [...results[Number(screen)].explored, button],
        }
      })
    })
  }

  return Object.keys(results).reduce((prev, curr) => prev + Number(curr), 0)
}

run({
  part1: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: 4268,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: 35332647,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
