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

const growthFunctionGenerator = (initialLength: number) => (n: number) =>
  (n ** 2 + n) / 2 + initialLength
const invertedGrowthFunctionGenerator =
  (initialLength: number) => (n: number) =>
    n < initialLength ? 0 : Math.sqrt(1 / 4 + 2 * (n - initialLength)) - 1 / 2
const getLetterAt = (
  x: number,
  seed: string,
  passwordKey: Record<number, string>,
) => {
  const iteration = Math.floor(invertedGrowthFunctionGenerator(seed.length)(x))
  const initialIterationPosition = growthFunctionGenerator(seed.length)(
    iteration,
  )
  const diff = x - initialIterationPosition
  const calculatedPosition = iteration * 2 - diff
  return passwordKey[calculatedPosition]
}

// max_number = (iterationAmount ** 2 + iterationAmount)/2 + initialLength
// 0 = iterationAmount/2 ** 2 + iterationAmount/2 + (initialLength - maxNumber)
// iterationAmount = Math.sqrt(1/4 + 2*(maxNumber - initialLength)) - 1/2

// y = (x ** 2 + x) / 2
// 0 = 1/2 x **2 + 1/2 x - y
// x = sqrt(1/4 + 2 * y) - 1/2

const extendPassword = (input: Input, iteration = 0) => {
  if (input.seed.length >= input.start + input.length) {
    return input
  }
  console.log(
    `${iteration}-${2 * iteration} -> ${input.seed.length}-${
      input.seed.length + iteration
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
  let rangesToCalculate = [[input.start - 1, input.start - 1 + input.length]]
  while (rangesToCalculate.length < 20) {
    const prevRange = rangesToCalculate[rangesToCalculate.length - 1]
    let newRange = [
      Math.floor(invertedGrowthFunction(prevRange[0])),
      Math.ceil(invertedGrowthFunction(prevRange[0] + prevRange[1]) * 2),
    ]
    rangesToCalculate.push(newRange)
    if (newRange[0] <= 1) {
      break
    }
  }
  rangesToCalculate.reverse()
  const passwordKey: Record<number, string> = input.seed
    .split("")
    .reduce((prev, curr, i) => {
      return { ...prev, [i]: curr }
    }, {})

  rangesToCalculate.forEach(([from, to]) => {
    for (let i = from; i < to; i++) {
      if (!passwordKey[i]) {
        passwordKey[i] = getLetterAt(i, input.seed, passwordKey)
      }
    }
  })
  let password = ""
  for (let i = input.start - 1; i < input.start + input.length - 1; i++) {
    password += passwordKey[i]
  }
  return password
}

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  const password = getPassword(input)

  return password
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
