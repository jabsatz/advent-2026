export type TokenType =
  | "Literal"
  | "Operator"
  | "Variable"
  | "Left Parenthesis"
  | "Right Parenthesis"

export class Token {
  type: TokenType
  value: string

  constructor(type: TokenType, value: string) {
    this.type = type
    this.value = value
  }
}

export const tokenize = (expression: string) => {
  let result: Token[] = []
  let letterBuffer: string[] = []
  let positionBuffer: string[] = []

  const emptyLetterBuffer = () => {
    if (letterBuffer.length) {
      result.push(new Token("Variable", letterBuffer.join("")))
      letterBuffer = []
    }
  }
  const emptyPositionBuffer = () => {
    if (positionBuffer.length) {
      if (
        positionBuffer.length === 1 &&
        (positionBuffer[0] === "+" || positionBuffer[0] === "-")
      ) {
        // it's a regular +/-
        result.push(new Token("Operator", positionBuffer[0]))
      } else {
        result.push(new Token("Literal", positionBuffer.join("")))
      }
      positionBuffer = []
    }
  }

  expression
    .replaceAll(/\s+/g, "")
    .split("")
    .forEach((char, i) => {
      if (char.match(/\+|-|\d|,/)) {
        emptyLetterBuffer()
        positionBuffer.push(char)
      } else if (char.match(/[A-Z]/)) {
        emptyPositionBuffer()
        letterBuffer.push(char)
      } else {
        emptyLetterBuffer()
        emptyPositionBuffer()
        if (char.match(/=|\^|>|\+|-/)) {
          result.push(new Token("Operator", char))
        } else if (char.match(/\(/)) {
          result.push(new Token("Left Parenthesis", char))
        } else if (char.match(/\)/)) {
          result.push(new Token("Right Parenthesis", char))
        }
      }
    })

  return result
}

export const evaluate = (expression: string) => {
  const tokens = tokenize(expression)

  for (const token in tokens) {
  }
}
