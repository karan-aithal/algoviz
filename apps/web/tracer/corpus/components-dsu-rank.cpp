// expect: union-find
#include <bits/stdc++.h>
using namespace std;
vector<int> up(7), rk(7, 0);
int top(int x) { return up[x] == x ? x : up[x] = top(up[x]); }
void join(int a, int b) {
  a = top(a);
  b = top(b);
  if (a == b) return;
  if (rk[a] < rk[b]) swap(a, b);
  up[b] = a;
  if (rk[a] == rk[b]) rk[a]++;
}
int main() {
  iota(up.begin(), up.end(), 0);
  join(0, 1);
  join(2, 3);
  join(1, 3);
  join(4, 5);
  int n = 0;
  for (int i = 0; i < 7; i++) n += top(i) == i;
  cout << n;
}
