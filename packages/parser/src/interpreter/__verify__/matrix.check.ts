import { Lexer } from "../../lexer/Lexer";
import { CppParser } from "../../parser/CppParser";
import { CppInterpreter } from "../CppInterpreter";

function run(src: string, cin?: Record<string, number[]>, mat?: Record<string, number[][]>) {
  const program = new CppParser(new Lexer(src).tokenize()).parse();
  const result  = new CppInterpreter().interpret(program, [], [], cin, mat, src);
  const last    = result.ops[result.ops.length - 1];
  return {
    fns: program.functions.map((f) => f.name),
    message: last?.message,
    matrices: (last?.variables.__matrices__ ?? []) as Array<{ name: string; rows: number[][] }>,
    // Mid-run scalars — the last step is after the function returned, so its scope is gone
    midVars: result.ops[Math.floor(result.ops.length / 2)]?.variables as Record<string, unknown> | undefined,
  };
}

// class Solution { static const int MOD; ... } — members reach the interpreter as globals
const modCase = run(`class Solution {
public:
    static const int MOD = 100;
    int f(int n) { vector<int> a(3, 0); for (int i = 0; i < 3; i++) a[i] = (i + n) % MOD; return a[2]; }
};`, { n: [7] });
console.assert(modCase.fns.length === 1, "class method extracted");
console.assert(modCase.message === "Result: 9", `static const member: want Result: 9, got ${modCase.message}`);

// vector<vector<int>> dp(rows, vector<int>(cols, fill)) — local 2D allocation + snapshot
const dp = run(`int f() { vector<vector<int>> dp(2, vector<int>(3, 0)); dp[1][2] = 5; return dp[1][2]; }`);
console.assert(dp.message === "Result: 5", `2D ctor: got ${dp.message}`);
console.assert(
  JSON.stringify(dp.matrices) === JSON.stringify([{ name: "dp", rows: [[0, 0, 0], [0, 0, 5]] }]),
  `local matrix snapshot: got ${JSON.stringify(dp.matrices)}`,
);

// for (auto& row : matrix) — element binds to the row, not to 0
const rangeFor = run(
  `int f(vector<vector<int>>& m) { int s = 0; for (auto& row : m) s = s * 10 + row[0]; return s; }`,
  undefined, { m: [[1, 9], [2, 9], [3, 9]] },
);
console.assert(rangeFor.message === "Result: 123", `range-for over matrix: got ${rangeFor.message}`);

// Spiral Matrix — boundary vars must survive into the step snapshot for the walls overlay
const spiral = run(`vector<int> spiralOrder(vector<vector<int>>& matrix) {
    vector<int> res;
    int top = 0, bottom = matrix.size() - 1, left = 0, right = matrix[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) res.push_back(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) res.push_back(matrix[r][right]);
        right--;
        if (top <= bottom) { for (int c = right; c >= left; c--) res.push_back(matrix[bottom][c]); bottom--; }
        if (left <= right) { for (int r = bottom; r >= top; r--) res.push_back(matrix[r][left]); left++; }
    }
    return res;
}`, undefined, { matrix: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] });
console.assert(spiral.message === "Result: [1, 2, 3, 6, 9, 8, 7, 4, 5]", `spiral: got ${spiral.message}`);
console.assert(
  ["top", "bottom", "left", "right"].every((k) => typeof spiral.midVars?.[k] === "number"),
  "spiral boundary vars present in step variables",
);

// Rotate Image — in-place matrix writes land in the snapshot
const rotate = run(`void rotate(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) { int t = matrix[i][j]; matrix[i][j] = matrix[j][i]; matrix[j][i] = t; }
    for (int i = 0; i < n; i++) for (int j = 0; j < n / 2; j++) { int t = matrix[i][j]; matrix[i][j] = matrix[i][n-1-j]; matrix[i][n-1-j] = t; }
}`, undefined, { matrix: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] });
console.assert(
  JSON.stringify(rotate.matrices[0]?.rows) === JSON.stringify([[7, 4, 1], [8, 5, 2], [9, 6, 3]]),
  `rotate: got ${JSON.stringify(rotate.matrices[0]?.rows)}`,
);

// Set Matrix Zeroes — crosshair source data
const zeroes = run(`void setZeroes(vector<vector<int>>& matrix) {
    int rows = matrix.size(), cols = matrix[0].size();
    vector<int> markRow(rows, 0);
    vector<int> markCol(cols, 0);
    for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) if (matrix[r][c] == 0) { markRow[r] = 1; markCol[c] = 1; }
    for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) if (markRow[r] == 1 || markCol[c] == 1) matrix[r][c] = 0;
}`, undefined, { matrix: [[1, 1, 1], [1, 0, 1], [1, 1, 1]] });
console.assert(
  JSON.stringify(zeroes.matrices[0]?.rows) === JSON.stringify([[1, 0, 1], [0, 0, 0], [1, 0, 1]]),
  `setZeroes: got ${JSON.stringify(zeroes.matrices[0]?.rows)}`,
);

console.log("matrix.check: done");
