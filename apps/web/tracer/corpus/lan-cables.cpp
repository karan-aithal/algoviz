// expect: kruskal,union-find
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
struct Sets {
  map<string, string> up;
  string find(string x) { if (!up.count(x)) up[x] = x; return up[x] == x ? x : up[x] = find(up[x]); }
  bool join(string a, string b) { a = find(a); b = find(b); if (a == b) return false; up[a] = b; return true; }
};
int main() {
  vector<tuple<int, string, string>> c = {{7, "hub", "pc"}, {2, "pc", "tv"}, {3, "hub", "tv"}, {6, "nas", "hub"}, {4, "nas", "tv"}};
  sort(begin(c), end(c));
  Sets s;
  int metres = 0;
  for (auto& [m, a, b] : c) if (s.join(a, b)) metres += m;
  cout << metres;
}
