import type { Token, TokenKind } from "../lexer/Token";
import type {
  Program, FuncDecl, Param, TypeSpec,
  Stmt, VarDeclStmt, VarDeclarator, ExprStmt, BlockStmt,
  IfStmt, ForStmt, RangeForStmt, WhileStmt, DoWhileStmt, ReturnStmt, BreakStmt, ContinueStmt,
  Expr, NumLiteral, BoolLiteral, NullLiteral, CharLiteral, Identifier,
  BinaryExpr, BinaryOp, PostfixExpr, AssignExpr, AssignOp,
  IndexExpr, CallExpr, MemberExpr, TernaryExpr, InitListExpr, LambdaExpr,
} from "../ast/ASTNode";

function charLitCode(raw: string): number {
  return raw.charCodeAt(0) || 0;
}

const TYPE_KEYWORDS: TokenKind[] = [
  "KW_INT", "KW_BOOL", "KW_VOID", "KW_AUTO", "KW_FLOAT",
  "KW_DOUBLE", "KW_CHAR", "KW_LONG", "KW_SHORT",
  "KW_UNSIGNED", "KW_SIGNED",
];

/** Storage-class / qualifier words the lexer emits as plain IDENTs */
const DECL_MODIFIERS = ["static", "inline", "constexpr", "mutable", "virtual", "explicit"];

/** Container types whose `T<...>(args)` temporaries are treated as constructor calls */
const CONTAINER_CTORS = ["vector", "list", "deque", "array"];

export class ParseError extends Error {
  readonly line: number;
  constructor(message: string, line: number) {
    super(`[Line ${line}] ${message}`);
    this.line = line;
  }
}

export class CppParser {
  private pos = 0;
  private readonly tokens: Token[];
  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────

  private peek(offset = 0): Token { return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)]; }
  private advance(): Token { return this.tokens[this.pos < this.tokens.length ? this.pos++ : this.pos]; }
  private check(kind: TokenKind): boolean { return this.peek().kind === kind; }
  private match(...kinds: TokenKind[]): boolean {
    if (kinds.includes(this.peek().kind)) { this.advance(); return true; }
    return false;
  }
  private expect(kind: TokenKind): Token {
    if (this.peek().kind !== kind) {
      throw new ParseError(`Expected '${kind}', got '${this.peek().kind}' ('${this.peek().value}')`, this.peek().line);
    }
    return this.advance();
  }
  private isAtEnd(): boolean { return this.peek().kind === "EOF"; }
  private isTypeKw(): boolean { return TYPE_KEYWORDS.includes(this.peek().kind) || this.peek().kind === "KW_CONST"; }

  /** True when the next tokens look like a qualified/template type starting with IDENT */
  private isIdentTypeStart(): boolean {
    if (this.peek().kind !== "IDENT") return false;
    // static/constexpr/... prefix a declaration
    if (DECL_MODIFIERS.includes(this.peek().value)) return true;
    const next = this.peek(1).kind;
    // std::vector, std::unordered_map etc.
    if (next === "SCOPE") return true;
    // Solution solver;  or  MyClass var = ...
    if (next === "IDENT") return true;
    // function<...>, vector<...> without std:: prefix
    if (next === "LT")    return true;
    return false;
  }

  /** Skip balanced <...> template argument list, including any () inside */
  private skipTemplateArgs(): void {
    if (!this.check("LT")) return;
    this.advance(); // consume <
    let depth = 1;
    let parenDepth = 0;
    while (!this.isAtEnd() && depth > 0) {
      const k = this.peek().kind;
      if (k === "LPAREN")  { parenDepth++; }
      else if (k === "RPAREN")  { if (parenDepth > 0) parenDepth--; }
      else if (parenDepth === 0) {
        if (k === "LT")          depth++;
        else if (k === "GT")     depth--;
        else if (k === "RSHIFT") { depth -= 2; }
      }
      this.advance();
    }
  }

  /** Parse a class/struct body: methods are returned, data members appended to `fields` */
  private parseClassBody(fields: VarDeclStmt[]): FuncDecl[] {
    this.expect("LBRACE");
    const methods: FuncDecl[] = [];
    while (!this.check("RBRACE") && !this.isAtEnd()) {
      // Skip access specifiers: public: private: protected:
      if (this.peek().kind === "IDENT"
          && ["public", "private", "protected"].includes(this.peek().value)
          && this.peek(1).kind === "COLON") {
        this.advance(); this.advance(); continue;
      }
      if (this.isTypeKw() || this.isIdentTypeStart()) {
        const saved = this.pos;
        try {
          const decl = this.parseFuncOrGlobalVar();
          if (decl.kind === "FuncDecl") methods.push(decl as FuncDecl);
          else fields.push(decl as VarDeclStmt);
        } catch {
          this.pos = saved;
          this.skipToRecovery();
        }
      } else {
        this.skipToRecovery();
      }
    }
    this.match("RBRACE");
    return methods;
  }

  // ── Program ──────────────────────────────────────────────────────────────────

  parse(): Program {
    const functions: FuncDecl[] = [];
    const globals: VarDeclStmt[] = [];

    while (!this.isAtEnd()) {
      // using namespace std; — skip
      if (this.peek().kind === "KW_USING") {
        while (!this.isAtEnd() && this.peek().kind !== "SEMI") this.advance();
        this.match("SEMI"); continue;
      }

      // class/struct DEFINITION: class Foo { ... }; — extract methods
      if ((this.peek().kind === "KW_CLASS" || this.peek().kind === "KW_STRUCT")
          && this.peek(1).kind === "IDENT") {
        const k2 = this.peek(2).kind;
        if (k2 === "LBRACE" || k2 === "COLON") {
          this.advance(); // skip 'class'/'struct'
          this.advance(); // skip class name
          // Skip inheritance clause: : public Base
          if (this.check("COLON")) {
            while (!this.isAtEnd() && !this.check("LBRACE")) this.advance();
          }
          const classMethods = this.parseClassBody(globals);
          functions.push(...classMethods);
          this.match("SEMI"); continue;
        }
      }

      // global var or function (type keyword or IDENT-based qualified type)
      if (this.isTypeKw() || this.isIdentTypeStart()
          || this.peek().kind === "KW_STRUCT" || this.peek().kind === "KW_CLASS") {
        const saved = this.pos;
        try {
          const decl = this.parseFuncOrGlobalVar();
          if (decl.kind === "FuncDecl") functions.push(decl as FuncDecl);
          else globals.push(decl as VarDeclStmt);
        } catch {
          // If parsing fails, skip to the next semicolon or brace
          this.pos = saved;
          this.skipToRecovery();
        }
        continue;
      }
      // Skip anything else (unknown tokens)
      this.advance();
    }
    return { kind: "Program", functions, globals };
  }

  private skipToRecovery(): void {
    let depth = 0;
    while (!this.isAtEnd()) {
      const k = this.peek().kind;
      if (k === "LBRACE") depth++;
      if (k === "RBRACE") { if (depth <= 0) { this.advance(); return; } depth--; }
      if (k === "SEMI" && depth === 0) { this.advance(); return; }
      this.advance();
    }
  }

  // Determines if the next tokens are a function declaration or a variable declaration
  private parseFuncOrGlobalVar(): FuncDecl | VarDeclStmt {
    const line = this.peek().line;
    const retType = this.parseTypeSpec();
    // If parseTypeSpec consumed an IDENT type (like Solution), there might be no IDENT left
    // The name should be the next IDENT token
    if (!this.check("IDENT")) throw new ParseError(`Expected identifier after type`, line);
    const name = this.expect("IDENT").value;

    // Function: type name ( ...
    if (this.check("LPAREN")) {
      return this.parseFuncRest(retType, name, line);
    }

    // Variable declaration
    return this.parseVarDeclRest(retType, name, line);
  }

  // ── Type Specifier ───────────────────────────────────────────────────────────

  private parseTypeSpec(): TypeSpec {
    let isConst = false;
    if (this.match("KW_CONST")) isConst = true;
    // Skip static/inline/constexpr/... (lexed as IDENT), const may follow either side
    while (this.peek().kind === "IDENT" && DECL_MODIFIERS.includes(this.peek().value)) {
      this.advance();
      if (this.match("KW_CONST")) isConst = true;
    }
    // Skip unsigned/signed modifiers
    this.match("KW_UNSIGNED");
    this.match("KW_SIGNED");

    let base: TypeSpec["base"] = "int";
    let isVector = false, isMap = false, isMatrix = false, isString = false;
    let typeName: string | undefined;
    switch (this.peek().kind) {
      case "KW_INT":    this.advance(); base = "int"; break;
      case "KW_BOOL":   this.advance(); base = "bool"; break;
      case "KW_VOID":   this.advance(); base = "void"; break;
      case "KW_AUTO":   this.advance(); base = "auto"; break;
      case "KW_FLOAT":  this.advance(); base = "float"; break;
      case "KW_DOUBLE": this.advance(); base = "double"; break;
      case "KW_CHAR":   this.advance(); base = "char"; break;
      case "KW_LONG":   
        this.advance(); 
        // Handle "long long"
        if (this.check("KW_LONG")) { 
          this.advance(); 
          base = "long";  // long long is treated as long
        } else {
          base = "long";
        }
        break;
      case "KW_SHORT":  this.advance(); base = "short"; break;
      case "KW_STRUCT": case "KW_CLASS": {
        this.advance();
        if (this.check("IDENT")) this.advance(); // class name
        base = "int"; // treat as int for interpreter purposes
        break;
      }
      default: {
        // IDENT type: qualified (std::vector) or user-defined (Solution)
        if (this.peek().kind === "IDENT") {
          typeName = this.advance().value; // e.g. "std"
          if (this.check("SCOPE")) {
            this.advance(); // consume ::
            if (this.check("IDENT")) typeName = this.advance().value; // e.g. "vector"
          }
          isVector = ["vector", "list", "deque", "array"].includes(typeName);
          isMap = ["unordered_map", "map", "unordered_set", "set"].includes(typeName);
          isString = typeName === "string";
          if (this.check("LT")) {
            // Peek inside <...> to detect vector<vector<...>> = 2D matrix
            const innerTok = this.peek(1); // token immediately after <
            if (isVector && innerTok.kind === "IDENT" && innerTok.value === "vector") {
              isMatrix = true;
            }
            this.skipTemplateArgs(); // skip <int> or <vector<int>> etc.
          }
          base = "int";
        }
        break;
      }
    }

    let isPointer = false, isRef = false;
    if (this.match("STAR"))  isPointer = true;
    if (this.match("AMP"))   isRef = true;
    if (this.match("KW_CONST")) isConst = true;

    return { base, isConst, isPointer, isRef, isVector, isMatrix, isMap, isString, typeName };
  }

  // ── Function declaration ──────────────────────────────────────────────────────

  private parseFuncRest(retType: TypeSpec, name: string, line: number): FuncDecl {
    this.expect("LPAREN");
    const params: Param[] = [];
    if (!this.check("RPAREN")) {
      do {
        params.push(this.parseParam());
      } while (this.match("COMMA"));
    }
    this.expect("RPAREN");

    // Handle function declarations without body (just prototype)
    if (this.match("SEMI")) {
      // prototype-only — return a stub with empty body
      return { kind: "FuncDecl", returnType: retType, name, params, body: { kind: "BlockStmt", body: [], line }, line };
    }

    const body = this.parseBlock();
    return { kind: "FuncDecl", returnType: retType, name, params, body, line };
  }

  private parseParam(): Param {
    const typeSpec = this.parseTypeSpec();

    // Anonymous param: type[], type*, type
    if (this.check("LBRACKET")) {
      this.advance();
      if (!this.check("RBRACKET")) this.parseExpr(); // size if present
      this.expect("RBRACKET");
      return { typeSpec: { ...typeSpec, isArray: true }, name: "" };
    }

    const name = this.check("IDENT") ? this.advance().value : "";

    // Array param: int arr[] or vector<int> arr or vector<int>& arr
    if (this.check("LBRACKET")) {
      this.advance();
      if (!this.check("RBRACKET")) this.parseExpr();
      this.expect("RBRACKET");
      return { typeSpec: { ...typeSpec, isArray: true }, name };
    }

    // Mark vector/list/deque/array types as arrays
    if (typeSpec.isVector || typeSpec.isMap) {
      return { typeSpec: { ...typeSpec, isArray: true }, name };
    }

    return { typeSpec, name };
  }

  // ── Variable declaration (statement) ──────────────────────────────────────────

  private parseVarDeclRest(typeSpec: TypeSpec, firstName: string, line: number): VarDeclStmt {
    const declarators: VarDeclarator[] = [this.parseVarDeclarator(typeSpec, firstName)];
    while (this.match("COMMA")) {
      const name = this.expect("IDENT").value;
      declarators.push(this.parseVarDeclarator(typeSpec, name));
    }
    this.match("SEMI");
    return { kind: "VarDeclStmt", typeSpec, declarators, line };
  }

  private parseVarDeclarator(_typeSpec: TypeSpec, name: string): VarDeclarator {
    // int arr[N]
    if (this.check("LBRACKET")) {
      this.advance();
      let arraySize: Expr | undefined;
      if (!this.check("RBRACKET")) arraySize = this.parseExpr();
      this.expect("RBRACKET");
      let init: Expr[] | undefined;
      if (this.match("ASSIGN")) {
        this.expect("LBRACE");
        init = [];
        if (!this.check("RBRACE")) {
          do { init.push(this.parseExpr()); } while (this.match("COMMA") && !this.check("RBRACE"));
        }
        this.expect("RBRACE");
      }
      return { name, arraySize, init };
    }
    // scalar  int x = expr
    let init: Expr | undefined;
    if (this.match("ASSIGN")) init = this.parseExpr();
    // vector<T> v(count, fillVal) or similar constructor call
    if (!init && this.check("LPAREN")) {
      this.advance(); // consume (
      const ctorArgs: Expr[] = [];
      if (!this.check("RPAREN")) {
        do { ctorArgs.push(this.parseExpr()); } while (this.match("COMMA") && !this.check("RPAREN"));
      }
      this.expect("RPAREN");
      return { name, ctorArgs };
    }
    return { name, init };
  }

  // ── Block & Statements ────────────────────────────────────────────────────────

  private parseBlock(): BlockStmt {
    const line = this.peek().line;
    this.expect("LBRACE");
    const body: Stmt[] = [];
    while (!this.check("RBRACE") && !this.isAtEnd()) {
      const s = this.parseStmt();
      if (s) body.push(s);
    }
    this.expect("RBRACE");
    return { kind: "BlockStmt", body, line };
  }

  private parseStmt(): Stmt | null {
    const line = this.peek().line;

    // Empty statement
    if (this.match("SEMI")) return null;

    // Block
    if (this.check("LBRACE")) return this.parseBlock();

    // if
    if (this.match("KW_IF")) {
      this.expect("LPAREN");
      const cond = this.parseExpr();
      this.expect("RPAREN");
      const then = this.parseStmtRequired();
      let alt: Stmt | undefined;
      if (this.match("KW_ELSE")) alt = this.parseStmtRequired();
      return { kind: "IfStmt", condition: cond, consequent: then, alternate: alt, line } as IfStmt;
    }

    // for
    if (this.match("KW_FOR")) {
      this.expect("LPAREN");
      let init: Stmt | undefined;
      if (!this.check("SEMI")) {
        if (this.isTypeKw() || this.isIdentTypeStart()) {
          const saved = this.pos;
          try {
            const t = this.parseTypeSpec();
            if (this.check("IDENT")) {
              const n = this.advance().value;
              // Range-based for: for (type name : container) — detect ':' after name
              if (this.check("COLON")) {
                this.advance(); // consume ':'
                const container = this.parseExpr();
                this.expect("RPAREN");
                const body = this.parseStmtRequired();
                return { kind: "RangeForStmt", elemType: t, elemName: n, container, body, line } as RangeForStmt;
              }
              init = this.parseVarDeclRest(t, n, line);
            } else {
              this.pos = saved;
              const e = this.parseExpr(); this.match("SEMI");
              init = { kind: "ExprStmt", expr: e, line } as ExprStmt;
            }
          } catch { this.pos = saved; this.advance(); }
        } else {
          const e = this.parseExpr();
          this.match("SEMI");
          init = { kind: "ExprStmt", expr: e, line } as ExprStmt;
        }
      } else this.advance(); // consume ;

      const cond = !this.check("SEMI") ? this.parseExpr() : undefined;
      this.expect("SEMI");
      const upd = !this.check("RPAREN") ? this.parseExpr() : undefined;
      this.expect("RPAREN");
      const body = this.parseStmtRequired();
      return { kind: "ForStmt", init, condition: cond, update: upd, body, line } as ForStmt;
    }

    // while
    if (this.match("KW_WHILE")) {
      this.expect("LPAREN");
      const cond = this.parseExpr();
      this.expect("RPAREN");
      const body = this.parseStmtRequired();
      return { kind: "WhileStmt", condition: cond, body, line } as WhileStmt;
    }

    // do-while
    if (this.match("KW_DO")) {
      const body = this.parseStmtRequired();
      this.expect("KW_WHILE");
      this.expect("LPAREN");
      const cond = this.parseExpr();
      this.expect("RPAREN");
      this.match("SEMI");
      return { kind: "DoWhileStmt", body, condition: cond, line } as DoWhileStmt;
    }

    // return
    if (this.match("KW_RETURN")) {
      const val = !this.check("SEMI") ? this.parseExpr() : undefined;
      this.match("SEMI");
      return { kind: "ReturnStmt", value: val, line } as ReturnStmt;
    }

    // break / continue
    if (this.match("KW_BREAK"))    { this.match("SEMI"); return { kind: "BreakStmt",    line } as BreakStmt; }
    if (this.match("KW_CONTINUE")) { this.match("SEMI"); return { kind: "ContinueStmt", line } as ContinueStmt; }

    // Variable declaration (starts with type keyword OR IDENT-based type)
    if (this.isTypeKw() || this.isIdentTypeStart()) {
      const saved = this.pos;
      try {
        const t = this.parseTypeSpec();
        if (this.check("IDENT")) {
          const n = this.advance().value;
          return this.parseVarDeclRest(t, n, line);
        }
        this.pos = saved;
      } catch { this.pos = saved; }
    }

    // Expression statement
    const expr = this.parseExpr();
    this.match("SEMI");
    return { kind: "ExprStmt", expr, line } as ExprStmt;
  }

  private parseStmtRequired(): Stmt {
    const s = this.parseStmt();
    if (s === null) return { kind: "BlockStmt", body: [], line: this.peek().line };
    return s;
  }

  // ── Expressions (Pratt-style precedence climbing) ─────────────────────────────

  parseExpr(): Expr { return this.parseAssign(); }

  private parseAssign(): Expr {
    const left = this.parseTernary();
    const op = this.peek().kind;
    const assignMap: Partial<Record<TokenKind, AssignOp>> = {
      ASSIGN: "=", PLUS_EQ: "+=", MINUS_EQ: "-=",
      STAR_EQ: "*=", SLASH_EQ: "/=", PERCENT_EQ: "%=",
    };
    if (op in assignMap) {
      const line = this.peek().line;
      this.advance();
      const val = this.parseAssign();
      return { kind: "AssignExpr", op: assignMap[op]!, target: left, value: val, line } as AssignExpr;
    }
    return left;
  }

  private parseTernary(): Expr {
    const cond = this.parseOr();
    if (this.match("QUESTION")) {
      const line = this.peek().line;
      const con = this.parseExpr();
      this.expect("COLON");
      const alt = this.parseTernary();
      return { kind: "TernaryExpr", condition: cond, consequent: con, alternate: alt, line } as TernaryExpr;
    }
    return cond;
  }

  private parseOr():    Expr { return this.parseBinary(["OR_OR"],               () => this.parseAnd()); }
  private parseAnd():   Expr { return this.parseBinary(["AND_AND"],             () => this.parseEq()); }
  private parseEq():    Expr { return this.parseBinary(["EQ", "NEQ"],           () => this.parseCmp()); }
  private parseCmp():   Expr { return this.parseBinary(["LT","GT","LE","GE"],   () => this.parseShift()); }
  private parseShift(): Expr { return this.parseBinary(["LSHIFT","RSHIFT"],     () => this.parseAdd()); }
  private parseAdd():   Expr { return this.parseBinary(["PLUS","MINUS"],        () => this.parseMul()); }
  private parseMul():   Expr { return this.parseBinary(["STAR","SLASH","PERCENT"], () => this.parseUnary()); }

  private parseBinary(ops: TokenKind[], next: () => Expr): Expr {
    let left = next();
    while (ops.includes(this.peek().kind)) {
      const line = this.peek().line;
      const opTok = this.advance();
      const right = next();
      const opMap: Partial<Record<TokenKind, BinaryOp>> = {
        PLUS: "+", MINUS: "-", STAR: "*", SLASH: "/", PERCENT: "%",
        LT: "<", GT: ">", LE: "<=", GE: ">=", EQ: "==", NEQ: "!=",
        AND_AND: "&&", OR_OR: "||",
        LSHIFT: "<<", RSHIFT: ">>",
      };
      left = { kind: "BinaryExpr", op: opMap[opTok.kind]!, left, right, line } as BinaryExpr;
    }
    return left;
  }

  private parseUnary(): Expr {
    const line = this.peek().line;
    const op = this.peek().kind;
    if (op === "MINUS") { this.advance(); return { kind: "UnaryExpr", op: "-", operand: this.parseUnary(), line }; }
    if (op === "BANG")  { this.advance(); return { kind: "UnaryExpr", op: "!", operand: this.parseUnary(), line }; }
    if (op === "AMP")   { this.advance(); return { kind: "UnaryExpr", op: "&", operand: this.parseUnary(), line }; }
    if (op === "STAR")  { this.advance(); return { kind: "UnaryExpr", op: "*", operand: this.parseUnary(), line }; }
    if (op === "INC")   { this.advance(); return { kind: "UnaryExpr", op: "++", operand: this.parseUnary(), line }; }
    if (op === "DEC")   { this.advance(); return { kind: "UnaryExpr", op: "--", operand: this.parseUnary(), line }; }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      const line = this.peek().line;
      if (this.match("INC")) { expr = { kind: "PostfixExpr", op: "++", operand: expr, line } as PostfixExpr; continue; }
      if (this.match("DEC")) { expr = { kind: "PostfixExpr", op: "--", operand: expr, line } as PostfixExpr; continue; }
      if (this.match("LBRACKET")) {
        const idx = this.parseExpr();
        this.expect("RBRACKET");
        expr = { kind: "IndexExpr", object: expr, index: idx, line } as IndexExpr;
        continue;
      }
      if (this.match("LPAREN")) {
        const args: Expr[] = [];
        if (!this.check("RPAREN")) {
          do { args.push(this.parseExpr()); } while (this.match("COMMA") && !this.check("RPAREN"));
        }
        this.expect("RPAREN");
        expr = { kind: "CallExpr", callee: expr, args, line } as CallExpr;
        continue;
      }
      if (this.check("DOT") || this.check("ARROW")) {
        const op = this.advance().value as "." | "->";
        const member = this.expect("IDENT").value;
        expr = { kind: "MemberExpr", object: expr, member, op, line } as MemberExpr;
        continue;
      }
      break;
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const tok = this.peek();
    const line = tok.line;

    if (tok.kind === "NUM_LIT") {
      this.advance();
      return { kind: "NumLiteral", value: parseFloat(tok.value), line } as NumLiteral;
    }
    if (tok.kind === "KW_TRUE")  { this.advance(); return { kind: "BoolLiteral", value: true,  line } as BoolLiteral; }
    if (tok.kind === "KW_FALSE") { this.advance(); return { kind: "BoolLiteral", value: false, line } as BoolLiteral; }
    if (tok.kind === "KW_NULL" || tok.kind === "KW_NULLPTR") { this.advance(); return { kind: "NullLiteral", line } as NullLiteral; }
    if (tok.kind === "STRING_LIT") { this.advance(); return { kind: "StringLiteral", value: tok.value, line }; }
    if (tok.kind === "CHAR_LIT") { this.advance(); return { kind: "CharLiteral", value: charLitCode(tok.value), line } as CharLiteral; }

    if (tok.kind === "IDENT") {
      this.advance();
      // Handle std::swap / std::cout etc.
      if (this.check("SCOPE")) {
        this.advance();
        const member = this.check("IDENT") ? this.advance().value : "";
        // std::vector<int>(n, v) — drop template args so parsePostfix sees vector(n, v)
        if (this.check("LT") && CONTAINER_CTORS.includes(member)) {
          this.skipTemplateArgs();
          return { kind: "Identifier", name: member, line } as Identifier;
        }
        const obj: Identifier = { kind: "Identifier", name: tok.value, line };
        return { kind: "MemberExpr", object: obj, member, op: ".", line } as MemberExpr;
      }
      // vector<int>(n, v) temporary — same, without the std:: prefix
      if (this.check("LT") && CONTAINER_CTORS.includes(tok.value)) {
        this.skipTemplateArgs();
      }
      return { kind: "Identifier", name: tok.value, line } as Identifier;
    }

    if (tok.kind === "LPAREN") {
      this.advance();
      // Cast expression: (int) expr — treat as no-op
      if (this.isTypeKw()) {
        this.parseTypeSpec();
        this.expect("RPAREN");
        return this.parseUnary();
      }
      const e = this.parseExpr();
      this.expect("RPAREN");
      return e;
    }

    // Initializer list / brace-enclosed: {a, b, c}
    if (tok.kind === "LBRACE") {
      this.advance();
      const items: Expr[] = [];
      if (!this.check("RBRACE")) {
        do { items.push(this.parseExpr()); } while (this.match("COMMA") && !this.check("RBRACE"));
      }
      this.match("RBRACE");
      return { kind: "InitListExpr", items, line } as InitListExpr;
    }

    // Lambda expression: [captures](params) -> type { body }
    if (tok.kind === "LBRACKET") {
      return this.parseLambda(line);
    }

    // Unknown/skipped token — return 0
    this.advance();
    return { kind: "NumLiteral", value: 0, line };
  }

  /** Parse a C++ lambda: [capture](params) -> retType { body } */
  private parseLambda(line: number): LambdaExpr {
    this.advance(); // consume '['
    // Skip capture list: everything until matching ']'
    while (!this.isAtEnd() && !this.check("RBRACKET")) this.advance();
    this.match("RBRACKET"); // consume ']'

    this.expect("LPAREN");
    const params: Param[] = [];
    if (!this.check("RPAREN")) {
      do { params.push(this.parseParam()); } while (this.match("COMMA") && !this.check("RPAREN"));
    }
    this.expect("RPAREN");

    // Skip optional trailing specifiers and -> return_type
    while (!this.isAtEnd() && !this.check("LBRACE") && !this.check("ARROW")) {
      if (this.peek().kind === "ARROW") break;
      this.advance();
    }
    if (this.match("ARROW")) {
      this.parseTypeSpec(); // consume return type
    }

    const body = this.parseBlock();
    return { kind: "LambdaExpr", params, body, line } as LambdaExpr;
  }
}
