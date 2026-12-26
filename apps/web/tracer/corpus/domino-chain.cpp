// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct Tile { int a, b; bool used = false; };
vector<Tile> tiles = {{1, 2}, {2, 3}, {3, 1}, {2, 4}, {4, 5}};
int longest = 0;
void extend(int end, int len) {
  longest = max(longest, len);
  for (auto& t : tiles) {
    if (t.used || (t.a != end && t.b != end)) continue;
    t.used = true;
    extend(t.a == end ? t.b : t.a, len + 1);
    t.used = false;
  }
}
int main() {
  extend(1, 0);
  cout << longest;
}
