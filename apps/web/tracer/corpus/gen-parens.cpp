// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
void build(string cur, int open, int close, int n, vector<string>& out) {
  if (cur.size() == 2 * n) {
    out.push_back(cur);
    return;
  }
  if (open < n) build(cur + "(", open + 1, close, n, out);
  if (close < open) build(cur + ")", open, close + 1, n, out);
}
int main() {
  vector<string> out;
  build("", 0, 0, 3, out);
  for (auto& s : out) cout << s << "\n";
}
