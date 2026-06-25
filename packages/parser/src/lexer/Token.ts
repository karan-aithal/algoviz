export type TokenKind =
  // Literals
  | "NUM_LIT" | "STRING_LIT" | "CHAR_LIT"
  // Identifier
  | "IDENT"
  // Type keywords
  | "KW_INT" | "KW_BOOL" | "KW_VOID" | "KW_AUTO" | "KW_FLOAT" | "KW_DOUBLE" | "KW_CHAR" | "KW_LONG" | "KW_SHORT" | "KW_UNSIGNED" | "KW_SIGNED"
  // Control flow
  | "KW_FOR" | "KW_WHILE" | "KW_DO" | "KW_IF" | "KW_ELSE" | "KW_RETURN" | "KW_BREAK" | "KW_CONTINUE"
  // Values
  | "KW_TRUE" | "KW_FALSE" | "KW_NULL" | "KW_NULLPTR"
  // Other keywords
  | "KW_CONST" | "KW_STRUCT" | "KW_CLASS" | "KW_NEW" | "KW_DELETE"
  | "KW_USING" | "KW_NAMESPACE" | "KW_TEMPLATE" | "KW_TYPENAME"
  // Arithmetic
  | "PLUS" | "MINUS" | "STAR" | "SLASH" | "PERCENT"
  // Comparison
  | "LT" | "GT" | "LE" | "GE" | "EQ" | "NEQ"
  // Shift / stream
  | "LSHIFT" | "RSHIFT"
  // Logical
  | "AND_AND" | "OR_OR" | "BANG" | "AMP"
  // Assignment
  | "ASSIGN" | "PLUS_EQ" | "MINUS_EQ" | "STAR_EQ" | "SLASH_EQ" | "PERCENT_EQ"
  // Inc/Dec
  | "INC" | "DEC"
  // Delimiters
  | "LPAREN" | "RPAREN" | "LBRACE" | "RBRACE" | "LBRACKET" | "RBRACKET"
  | "SEMI" | "COMMA" | "DOT" | "ARROW" | "SCOPE" | "COLON" | "QUESTION"
  // Preprocessor / ignored
  | "HASH"
  // End
  | "EOF";

export interface Token {
  readonly kind: TokenKind;
  readonly value: string;
  readonly line: number;
  readonly col: number;
}

export const KEYWORDS: Record<string, TokenKind> = {
  int: "KW_INT", bool: "KW_BOOL", void: "KW_VOID", auto: "KW_AUTO",
  float: "KW_FLOAT", double: "KW_DOUBLE", char: "KW_CHAR",
  long: "KW_LONG", short: "KW_SHORT", unsigned: "KW_UNSIGNED", signed: "KW_SIGNED",
  for: "KW_FOR", while: "KW_WHILE", do: "KW_DO",
  if: "KW_IF", else: "KW_ELSE", return: "KW_RETURN",
  break: "KW_BREAK", continue: "KW_CONTINUE",
  true: "KW_TRUE", false: "KW_FALSE", nullptr: "KW_NULLPTR", null: "KW_NULL", NULL: "KW_NULL",
  const: "KW_CONST", struct: "KW_STRUCT", class: "KW_CLASS",
  new: "KW_NEW", delete: "KW_DELETE",
  using: "KW_USING", namespace: "KW_NAMESPACE",
  template: "KW_TEMPLATE", typename: "KW_TYPENAME",
};

