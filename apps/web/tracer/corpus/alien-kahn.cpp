// expect: topological-sort
// allow: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<char, set<char>> next;
  map<char, int> need;
  vector<string> words = {"wrt", "wrf", "er", "ett", "rftt"};
  for (auto& w : words) for (char c : w) need[c] = 0;
  for (int i = 0; i + 1 < words.size(); i++) {
    string a = words[i], b = words[i + 1];
    for (int j = 0; j < min(a.size(), b.size()); j++) {
      if (a[j] != b[j]) {
        if (next[a[j]].insert(b[j]).second) need[b[j]]++;
        break;
      }
    }
  }
  queue<char> q;
  for (auto& [c, n] : need) if (!n) q.push(c);
  string order;
  while (!q.empty()) {
    char c = q.front();
    q.pop();
    order += c;
    for (char d : next[c]) {
      need[d]--;
      if (need[d] == 0) q.push(d);
    }
  }
  cout << order;
}
