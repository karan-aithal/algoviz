// expect: dp
#include <bits/stdc++.h>
using namespace std;
map<pair<string, string>, int> memo;
int dist(string a, string b) {
  if (a.empty() || b.empty()) return a.size() + b.size();
  auto k = make_pair(a, b);
  if (memo.count(k)) return memo[k];
  string x = a.substr(1), y = b.substr(1);
  if (a[0] == b[0]) return memo[k] = dist(x, y);
  return memo[k] = 1 + min({dist(x, b), dist(a, y), dist(x, y)});
}
int main() { cout << dist("kit", "sat"); }
