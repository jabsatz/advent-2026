import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput.split("\n")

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
      let permutation = Array(permutationLength).fill("?")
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
