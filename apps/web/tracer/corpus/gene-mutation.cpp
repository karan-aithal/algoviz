// expect: bfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  string start = "AACCGGTT", end = "AAACGGTA";
  vector<string> bank = {"AACCGGTA", "AACCGCTA", "AAACGGTA"};
  set<string> seen{start};
  queue<string> q({start});
  int steps = 0;
  bool done = false;
  while (!q.empty() && !done) {
    int n = q.size();
    while (n--) {
      string cur = q.front();
      q.pop();
      if (cur == end) { done = true; break; }
      for (string& b : bank) {
        int diff = 0;
        for (int i = 0; i < 8; i++) diff += b[i] != cur[i];
        if (diff == 1 && !seen.count(b)) {
          seen.insert(b);
          q.push(b);
        }
      }
    }
    if (!done) steps++;
  }
  cout << steps;
}
