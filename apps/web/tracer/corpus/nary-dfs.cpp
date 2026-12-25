// expect: dfs
#include <bits/stdc++.h>
using namespace std;
map<string, vector<string>> kids = {{"root", {"usr", "etc"}}, {"usr", {"bin", "lib"}}, {"etc", {}}, {"bin", {}}, {"lib", {}}};
int total(const string& dir) {
  int n = 1;
  for (const string& k : kids[dir]) n += total(k);
  return n;
}
int main() { cout << total("root"); }
