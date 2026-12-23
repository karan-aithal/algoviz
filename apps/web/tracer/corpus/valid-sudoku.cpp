// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> raw = {"53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"};
  vector<vector<char>> board;
  for (auto& row : raw) board.push_back(vector<char>(row.begin(), row.end()));
  unordered_set<string> seen;
  bool ok = true;
  for (int r = 0; r < 9 && ok; r++)
    for (int col = 0; col < 9; col++) {
      char v = board[r][col];
      if (v == '.') continue;
      string a = string("r") + to_string(r) + v, b = string("c") + to_string(col) + v, d = string("b") + to_string(r / 3 * 3 + col / 3) + v;
      if (seen.count(a) || seen.count(b) || seen.count(d)) { ok = false; break; }
      seen.insert(a); seen.insert(b); seen.insert(d);
    }
  cout << ok;
}
