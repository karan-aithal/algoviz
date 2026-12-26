// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
void split(int left, int cap, vector<int>& used) {
  if (!left) { for (int u : used) cout << u; cout << ' '; return; }
  for (int c = min(left, cap); c; c--) {
    used.push_back(c);
    split(left - c, c, used);
    used.pop_back();
  }
}
int main() { vector<int> used; split(4, 4, used); }
