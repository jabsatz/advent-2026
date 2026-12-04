import run from "aocrunner"
import _ from "lodash"

const parseInput = (rawInput: string) => rawInput.split("\n")

const getPermuations = (input: string[]): string[] =>
  input.length === 1
    ? [input[0]]
    : input.flatMap((letter, i, arr) =>
        getPermuations(arr.filter((_, j) => j !== i)).map(
          (perm) => letter + perm,
        ),
      )

const checkPermutation = (perm: string, input: string) => {
  for (let i = 0; i < input.length; i++) {
    if (input[i] !== "?" && perm[i % perm.length] !== input[i]) return false
  }
  return true
}

const part1old = (rawInput: string) => {
  const input = parseInput(rawInput)

  return input.reduce((prev, curr) => {
    const colors = curr
      .split("")
      .filter((char, i) => char !== "?" && curr.indexOf(char) === i)

    if (colors.length === 1) return prev + 1

    let permutations = getPermuations(colors)

    console.log(permutations)

    if (permutations.some((perm) => checkPermutation(perm, curr)))
      return permutations[0].length

    for (let i = colors.length; i < curr.length; i++) {}

    console.error(`can\'t find permutation for ${curr}, colors: ${colors}`)

    return prev + colors.length
  }, 0)
}

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  return input.reduce((total, line) => {
    const colors = line
      .split("")
      .filter((char, i) => char !== "?" && line.indexOf(char) === i)

    if (colors.length === 0) {
      // console.log(`all ? in "${line}" any 1-color permutation works`)
      return total + 1
    }

    for (
      let permutationLength = 1;
      permutationLength < line.length;
      permutationLength++
    ) {
      let permutation = _.fill(
        Array(permutationLength),
        "?",
        0,
        permutationLength,
      )
      let earlyContinue = false

      for (let position = 0; position < line.length; position++) {
        const char = line[position]
        if (char === "?") continue
        const requiredPosition = position % permutationLength
        if (
          permutation.some(
            (char2, requiredPosition2) =>
              char2 !== "?" &&
              char2 !== char &&
              requiredPosition === requiredPosition2,
          )
        ) {
          earlyContinue = true
          break
        }
        permutation[requiredPosition] = char
      }

      if (earlyContinue) continue
      // console.log(`permutation found for ${line} is ${permutation.join("")}`)
      return total + permutation.length
    }
    return total + line.length
  }, 0)
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  return part1(input.join(""))
}

run({
  part1: {
    tests: [
      {
        // input: `?rv`,
        input: `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
        expected: 16,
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
