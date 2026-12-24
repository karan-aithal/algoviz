// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  int A = 4, B = 3, want = 2;
  set<pair<int,int>> been;
  queue<vector<int>> q;
  q.push({0, 0, 0});
  been.insert({0, 0});
  while (!q.empty()) {
    auto s = q.front();
    q.pop();
    int a = s[0], b = s[1];
    if (a == want || b == want) { cout << s[2]; break; }
    int ab = min(a, B - b), ba = min(b, A - a);
    vector<pair<int,int>> next = {{A, b}, {a, B}, {0, b}, {a, 0}, {a - ab, b + ab}, {a + ba, b - ba}};
    for (auto& n : next) {
      if (been.insert(n).second) q.push({n.first, n.second, s[2] + 1});
    }
  }
}
