// ── Type specifiers ────────────────────────────────────────────────────────────

export type TypeSpec = {
  base: "int" | "bool" | "void" | "auto" | "float" | "double" | "char" | "long" | "short";
  isConst?: boolean;
  isPointer?: boolean;   // int*
  isRef?: boolean;       // int&
  isArray?: boolean;     // int[]  (parameter form)
  arraySize?: Expr;      // int[N] (local declaration)
  isVector?: boolean;    // std::vector<T>
  isMatrix?: boolean;    // std::vector<std::vector<T>> (2D matrix)
  isMap?: boolean;       // std::unordered_map / std::map / std::set
  isString?: boolean;    // std::string
  typeName?: string;     // user-defined type name (e.g. "Solution")
};

// ── Expressions ────────────────────────────────────────────────────────────────

export type Expr =
  | NumLiteral
  | BoolLiteral
  | NullLiteral
  | StringLiteral
  | CharLiteral
  | Identifier
  | BinaryExpr
  | UnaryExpr
  | PostfixExpr
  | AssignExpr
  | IndexExpr
  | CallExpr
  | MemberExpr
  | TernaryExpr
  | InitListExpr
  | LambdaExpr;

export interface NumLiteral    { kind: "NumLiteral";    value: number; line: number; }
export interface BoolLiteral   { kind: "BoolLiteral";   value: boolean; line: number; }
export interface NullLiteral   { kind: "NullLiteral";   line: number; }
export interface StringLiteral { kind: "StringLiteral"; value: string; line: number; }
export interface CharLiteral   { kind: "CharLiteral";   value: number; line: number; } // char code
export interface Identifier    { kind: "Identifier";    name: string; line: number; }

export type BinaryOp =
  | "+" | "-" | "*" | "/" | "%" 
  | "<" | ">" | "<=" | ">=" | "==" | "!="
  | "&&" | "||"
  | "<<" | ">>";

export interface BinaryExpr {
  kind: "BinaryExpr";
  op: BinaryOp;
  left: Expr;
  right: Expr;
  line: number;
}

export type UnaryOp = "-" | "+" | "!" | "~" | "*" | "&" | "++" | "--";
export interface UnaryExpr {
  kind: "UnaryExpr";
  op: UnaryOp;
  operand: Expr;
  line: number;
}

export type PostfixOp = "++" | "--";
export interface PostfixExpr {
  kind: "PostfixExpr";
  op: PostfixOp;
  operand: Expr;
  line: number;
}

export type AssignOp = "=" | "+=" | "-=" | "*=" | "/=" | "%=";
export interface AssignExpr {
  kind: "AssignExpr";
  op: AssignOp;
  target: Expr;
  value: Expr;
  line: number;
}

export interface IndexExpr {
  kind: "IndexExpr";
  object: Expr;
  index: Expr;
  line: number;
}

export interface CallExpr {
  kind: "CallExpr";
  callee: Expr;         // Identifier or MemberExpr (e.g. std::swap)
  args: Expr[];
  line: number;
}

export interface MemberExpr {
  kind: "MemberExpr";
  object: Expr;
  member: string;
  op: "." | "->";
  line: number;
}

export interface TernaryExpr {
  kind: "TernaryExpr";
  condition: Expr;
  consequent: Expr;
  alternate: Expr;
  line: number;
}

export interface InitListExpr {
  kind: "InitListExpr";
  items: Expr[];
  line: number;
}

export interface LambdaExpr {
  kind: "LambdaExpr";
  params: Param[];
  body: BlockStmt;
  line: number;
}

// ── Statements ─────────────────────────────────────────────────────────────────

export type Stmt =
  | VarDeclStmt
  | ExprStmt
  | BlockStmt
  | IfStmt
  | ForStmt
  | RangeForStmt
  | WhileStmt
  | DoWhileStmt
  | ReturnStmt
  | BreakStmt
  | ContinueStmt;

export interface VarDeclStmt {
  kind: "VarDeclStmt";
  typeSpec: TypeSpec;
  declarators: VarDeclarator[];
  line: number;
}

export interface VarDeclarator {
  name: string;
  arraySize?: Expr;           // int arr[N]
  init?: Expr | Expr[];       // scalar init or array initializer list
  ctorArgs?: Expr[];          // vector<T> v(count, val) constructor args
}

export interface ExprStmt {
  kind: "ExprStmt";
  expr: Expr;
  line: number;
}

export interface BlockStmt {
  kind: "BlockStmt";
  body: Stmt[];
  line: number;
}

export interface IfStmt {
  kind: "IfStmt";
  condition: Expr;
  consequent: Stmt;
  alternate?: Stmt;
  line: number;
}

export interface ForStmt {
  kind: "ForStmt";
  init?: Stmt;          // VarDeclStmt or ExprStmt or null
  condition?: Expr;
  update?: Expr;
  body: Stmt;
  line: number;
}

export interface RangeForStmt {
  kind: "RangeForStmt";
  elemType: TypeSpec;
  elemName: string;
  container: Expr;      // the array/vector expression being iterated
  body: Stmt;
  line: number;
}

export interface WhileStmt {
  kind: "WhileStmt";
  condition: Expr;
  body: Stmt;
  line: number;
}

export interface DoWhileStmt {
  kind: "DoWhileStmt";
  body: Stmt;
  condition: Expr;
  line: number;
}

export interface ReturnStmt {
  kind: "ReturnStmt";
  value?: Expr;
  line: number;
}

export interface BreakStmt    { kind: "BreakStmt";    line: number; }
export interface ContinueStmt { kind: "ContinueStmt"; line: number; }

// ── Top-level declarations ────────────────────────────────────────────────────

export interface Param {
  typeSpec: TypeSpec;
  name: string;
}

export interface FuncDecl {
  kind: "FuncDecl";
  returnType: TypeSpec;
  name: string;
  params: Param[];
  body: BlockStmt;
  line: number;
}

export interface Program {
  kind: "Program";
  functions: FuncDecl[];
  globals: VarDeclStmt[];
}
