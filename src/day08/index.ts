import run from "aocrunner"
import chalk from "chalk"

type Input = {
  seed: string
  start: number
  length: number
}

const parseInput = (rawInput: string) =>
  rawInput.split(`\n`).reduce((prev, curr) => {
    const [prop, value] = curr.split(": ")
    return {
      ...prev,
      [prop.replace("Password ", "").toLowerCase()]: !Number.isNaN(
        Number(value),
      )
        ? Number(value)
        : value,
    }
  }, {} as Input)

const growthFunction = (x: number) => (x ** 2 + x) / 2
const invertedGrowthFunctionGenerator =
  (initialLength: number) => (maxNumber: number) =>
    Math.sqrt(1 / 4 + 2 * (maxNumber - initialLength)) - 1 / 2

// max_number = (iteration_amount ** 2 + iteration_amount)/2 + initial_length
// max_number = iteration_amount/2 ** 2 + iteration_amount/2 + initial_length
// iteration_amount = Math.sqrt(1/4 - 2*initial_length) - 1/2

// y = (x ** 2 + x) / 2
// 0 = 1/2 x **2 + 1/2 x - y
// x = sqrt(1/4 + 2 * y) - 1/2

const extendPassword = (input: Input, iteration = 0) => {
  if (input.seed.length >= input.start + input.length) {
    return input
  }
  console.log(
    `${iteration + 1}-${2 * iteration + 1} -> ${input.seed.length + 1}-${
      input.seed.length + 1 + iteration
    }`,
  )
  process.stdout.write(input.seed.substring(0, iteration))
  process.stdout.write(
    chalk.bgGreen(
      chalk.black(input.seed.substring(iteration, iteration * 2 + 1)),
    ),
  )
  process.stdout.write(input.seed.substring(iteration * 2 + 1))
  process.stdout.write(
    chalk.bgBlue(
      chalk.black(
        input.seed
          .substring(iteration, iteration * 2 + 1)
          .split("")
          .reverse()
          .join(""),
      ),
    ),
  )
  process.stdout.write("\n")
  return extendPassword(
    {
      ...input,
      seed:
        input.seed +
        input.seed
          .substring(iteration, iteration * 2 + 1)
          .split("")
          .reverse()
          .join(""),
    },
    iteration + 1,
  )
}

const getPassword = (input: Input) => {
  const invertedGrowthFunction = invertedGrowthFunctionGenerator(
    input.seed.length,
  )
  let rangesToCalculate = [
    [
      Math.floor(invertedGrowthFunction(input.start)),
      Math.ceil(invertedGrowthFunction(input.start + input.length) * 2 - 1),
    ],
  ]
  while (rangesToCalculate.length < 20) {
    const prevRange = rangesToCalculate[rangesToCalculate.length - 1]
    let newRange = [
      Math.floor(invertedGrowthFunction(prevRange[0]) + 1),
      Math.ceil(invertedGrowthFunction(prevRange[1] + prevRange[0]) * 2),
    ]
    // if (Number.isNaN(newRange[0])) {
    //   break
    // }
    rangesToCalculate.push(newRange)
    if (newRange[0] <= 1 || Number.isNaN(newRange[0])) {
      break
    }
  }
  console.log(rangesToCalculate)
  let password = ""
  for (let i = input.start - 1; i < input.length; i++) {
    input.seed.length
  }
  return password
}

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  const password = getPassword(input)
  console.log(password)
  const { seed: extendedPassword } = extendPassword(input)

  return extendedPassword.substring(
    input.start - 1,
    input.start + input.length - 1,
  )
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  input.start += 100000000000000

  const password = getPassword(input)

  return password
}

run({
  part1: {
    tests: [
      {
        input: `Seed: abcde
Password start: 60
Password length: 8`,
        expected: "dceacbed",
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
