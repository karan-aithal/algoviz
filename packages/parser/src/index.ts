export { Lexer } from "./lexer/Lexer";
export { buildProfile } from "./viz/HeuristicProfiler";
export type { StaticFacts } from "./viz/HeuristicProfiler";
export { parseAnnotations } from "./viz/AnnotationParser";
export type { Token, TokenKind } from "./lexer/Token";
export { CppParser, ParseError } from "./parser/CppParser";
export { CppInterpreter } from "./interpreter/CppInterpreter";
export type { InterpretedOp, InterpretResult, OpKind, DetectedInput, CallTreeNode } from "./interpreter/CppInterpreter";
export type { Program, FuncDecl, Stmt, Expr } from "./ast/ASTNode";
