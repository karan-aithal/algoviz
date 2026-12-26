// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Dept { int staff; vector<Dept*> sub; };
int total(Dept* d) {
  if (d == nullptr) return 0;
  int n = d->staff;
  for (size_t i = 0; i < d->sub.size(); i++) n += total(d->sub[i]);
  return n;
}
int main() {
  Dept it{5, {}}, hr{2, {}}, web{7, {}}, tech{1, {&it, &web}}, all{1, {&tech, &hr}};
  cout << total(&all);
}
