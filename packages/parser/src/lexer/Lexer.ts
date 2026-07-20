import type { Token, TokenKind } from "./Token";
import { KEYWORDS } from "./Token";

export class Lexer {
  private pos = 0;
  private line = 1;
  private col = 1;
  private readonly src: string;

  constructor(src: string) {
    this.src = src;
  }

  tokenize(): Token[] {
    const tokens: Token[] = [];
    while (this.pos < this.src.length) {
      this.skipWhitespaceAndComments();
      if (this.pos >= this.src.length) break;
      const tok = this.readToken();
      if (tok !== null) tokens.push(tok);
    }
    tokens.push(this.makeToken("EOF", ""));
    return tokens;
  }

  private makeToken(kind: TokenKind, value: string): Token {
    return { kind, value, line: this.line, col: this.col };
  }

  private peek(offset = 0): string {
    return this.src[this.pos + offset] ?? "";
  }

  private advance(): string {
    const ch = this.src[this.pos++];
    if (ch === "\n") { this.line++; this.col = 1; } else { this.col++; }
    return ch;
  }

  private skipWhitespaceAndComments(): void {
    while (this.pos < this.src.length) {
      const ch = this.peek();
      if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
        this.advance(); continue;
      }
      // Line comment
      if (ch === "/" && this.peek(1) === "/") {
        while (this.pos < this.src.length && this.peek() !== "\n") this.advance();
        continue;
      }
      // Block comment
      if (ch === "/" && this.peek(1) === "*") {
        this.advance(); this.advance();
        while (this.pos < this.src.length) {
          if (this.peek() === "*" && this.peek(1) === "/") { this.advance(); this.advance(); break; }
          this.advance();
        }
        continue;
      }
      // Preprocessor directive — skip entire line
      if (ch === "#") {
        while (this.pos < this.src.length && this.peek() !== "\n") this.advance();
        continue;
      }
      break;
    }
  }

  private readToken(): Token | null {
    const startLine = this.line;
    const startCol = this.col;
    const ch = this.peek();

    // Number literal (supports integer, decimal, and scientific notation: 1e9, 1E-3, 2.5e+10)
    if (ch >= "0" && ch <= "9") {
      let num = "";
      while (this.pos < this.src.length && (this.peek() >= "0" && this.peek() <= "9" || this.peek() === ".")) {
        num += this.advance();
      }
      // Handle scientific notation: e/E followed by optional +/- and digits
      if (this.pos < this.src.length && (this.peek() === "e" || this.peek() === "E")) {
        const saved = this.pos;
        let exp = this.advance(); // consume 'e' or 'E'
        if (this.pos < this.src.length && (this.peek() === "+" || this.peek() === "-")) {
          exp += this.advance(); // consume optional sign
        }
        if (this.pos < this.src.length && this.peek() >= "0" && this.peek() <= "9") {
          while (this.pos < this.src.length && this.peek() >= "0" && this.peek() <= "9") {
            exp += this.advance();
          }
          num += exp;
        } else {
          // Not valid scientific notation — backtrack
          this.pos = saved;
        }
      }
      return { kind: "NUM_LIT", value: num, line: startLine, col: startCol };
    }

    // Identifier / keyword
    if (isIdentStart(ch)) {
      let id = "";
      while (this.pos < this.src.length && isIdentPart(this.peek())) {
        id += this.advance();
      }
      const kind: TokenKind = KEYWORDS[id] ?? "IDENT";
      return { kind, value: id, line: startLine, col: startCol };
    }

    // String literal
    if (ch === '"') {
      this.advance();
      let s = "";
      while (this.pos < this.src.length && this.peek() !== '"') {
        if (this.peek() === "\\") { this.advance(); s += decodeEscape(this.advance()); }
        else s += this.advance();
      }
      this.advance(); // closing "
      return { kind: "STRING_LIT", value: s, line: startLine, col: startCol };
    }

    // Char literal
    if (ch === "'") {
      this.advance();
      let c = "";
      if (this.peek() === "\\") { this.advance(); c = decodeEscape(this.advance()); }
      else c = this.advance();
      if (this.peek() === "'") this.advance();
      return { kind: "CHAR_LIT", value: c, line: startLine, col: startCol };
    }

    this.advance(); // consume the character

    // Multi-char operators
    switch (ch) {
      case "+": if (this.peek() === "+") { this.advance(); return { kind: "INC", value: "++", line: startLine, col: startCol }; }
                if (this.peek() === "=") { this.advance(); return { kind: "PLUS_EQ", value: "+=", line: startLine, col: startCol }; }
                return { kind: "PLUS", value: "+", line: startLine, col: startCol };
      case "-": if (this.peek() === "-") { this.advance(); return { kind: "DEC", value: "--", line: startLine, col: startCol }; }
                if (this.peek() === "=") { this.advance(); return { kind: "MINUS_EQ", value: "-=", line: startLine, col: startCol }; }
                if (this.peek() === ">") { this.advance(); return { kind: "ARROW", value: "->", line: startLine, col: startCol }; }
                return { kind: "MINUS", value: "-", line: startLine, col: startCol };
      case "*": if (this.peek() === "=") { this.advance(); return { kind: "STAR_EQ", value: "*=", line: startLine, col: startCol }; }
                return { kind: "STAR", value: "*", line: startLine, col: startCol };
      case "/": if (this.peek() === "=") { this.advance(); return { kind: "SLASH_EQ", value: "/=", line: startLine, col: startCol }; }
                return { kind: "SLASH", value: "/", line: startLine, col: startCol };
      case "%": if (this.peek() === "=") { this.advance(); return { kind: "PERCENT_EQ", value: "%=", line: startLine, col: startCol }; }
                return { kind: "PERCENT", value: "%", line: startLine, col: startCol };
      case "<": if (this.peek() === "=") { this.advance(); return { kind: "LE",     value: "<=", line: startLine, col: startCol }; }
                if (this.peek() === "<") { this.advance(); return { kind: "LSHIFT", value: "<<", line: startLine, col: startCol }; }
                return { kind: "LT", value: "<", line: startLine, col: startCol };
      case ">": if (this.peek() === "=") { this.advance(); return { kind: "GE",     value: ">=", line: startLine, col: startCol }; }
                if (this.peek() === ">") { this.advance(); return { kind: "RSHIFT", value: ">>", line: startLine, col: startCol }; }
                return { kind: "GT", value: ">", line: startLine, col: startCol };
      case "=": if (this.peek() === "=") { this.advance(); return { kind: "EQ", value: "==", line: startLine, col: startCol }; }
                return { kind: "ASSIGN", value: "=", line: startLine, col: startCol };
      case "!": if (this.peek() === "=") { this.advance(); return { kind: "NEQ", value: "!=", line: startLine, col: startCol }; }
                return { kind: "BANG", value: "!", line: startLine, col: startCol };
      case "&": if (this.peek() === "&") { this.advance(); return { kind: "AND_AND", value: "&&", line: startLine, col: startCol }; }
                return { kind: "AMP", value: "&", line: startLine, col: startCol };
      case "|": if (this.peek() === "|") { this.advance(); return { kind: "OR_OR", value: "||", line: startLine, col: startCol }; }
                return null; // single | not supported
      case ":": if (this.peek() === ":") { this.advance(); return { kind: "SCOPE", value: "::", line: startLine, col: startCol }; }
                return { kind: "COLON", value: ":", line: startLine, col: startCol };
      case "(": return { kind: "LPAREN", value: "(", line: startLine, col: startCol };
      case ")": return { kind: "RPAREN", value: ")", line: startLine, col: startCol };
      case "{": return { kind: "LBRACE", value: "{", line: startLine, col: startCol };
      case "}": return { kind: "RBRACE", value: "}", line: startLine, col: startCol };
      case "[": return { kind: "LBRACKET", value: "[", line: startLine, col: startCol };
      case "]": return { kind: "RBRACKET", value: "]", line: startLine, col: startCol };
      case ";": return { kind: "SEMI", value: ";", line: startLine, col: startCol };
      case ",": return { kind: "COMMA", value: ",", line: startLine, col: startCol };
      case ".": return { kind: "DOT", value: ".", line: startLine, col: startCol };
      case "?": return { kind: "QUESTION", value: "?", line: startLine, col: startCol };
      default:  return null; // unknown char, skip
    }
  }
}

const ESCAPE_CHARS: Record<string, string> = {
  n: "\n", t: "\t", r: "\r", "0": "\0", "\\": "\\", "'": "'", '"': '"',
};
function decodeEscape(ch: string): string {
  return ESCAPE_CHARS[ch] ?? ch;
}

function isIdentStart(ch: string): boolean {
  return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_";
}

function isIdentPart(ch: string): boolean {
  return isIdentStart(ch) || (ch >= "0" && ch <= "9");
}
