// expect: union-find
#include <bits/stdc++.h>
using namespace std;
int id[9], sz[9];
int f(int x) { while (id[x] != x) { id[x] = id[id[x]]; x = id[x]; } return x; }
void u(int a, int b) {
  a = f(a); b = f(b);
  if (a == b) return;
  if (sz[a] < sz[b]) swap(a, b);
  id[b] = a; sz[a] += sz[b];
}
int main() {
  for (int i = 0; i < 9; i++) id[i] = i, sz[i] = 1;
  const char* g = "aabacbccb";
  for (int i = 0; i < 9; i++) {
    if (i % 3 < 2 && g[i] == g[i + 1]) u(i, i + 1);
    if (i < 6 && g[i] == g[i + 3]) u(i, i + 3);
  }
  int top = 0;
  for (int i = 0; i < 9; i++) top = max(top, sz[f(i)]);
  cout << top;
}
