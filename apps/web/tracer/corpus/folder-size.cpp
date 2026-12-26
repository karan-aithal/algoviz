// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Folder { string name; int own; vector<Folder> inside; };
int size(const Folder& f) {
  int all = f.own;
  for (const Folder& g : f.inside) all += size(g);
  return all;
}
int main() {
  Folder root{"/", 1, {{"home", 4, {{"pics", 30, {}}, {"docs", 7, {}}}}, {"etc", 2, {}}}};
  cout << size(root);
}
