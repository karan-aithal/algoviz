// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
int jump(int x) { return (x * x + 1) % 23; }
int main() {
  int t = jump(3), h = jump(jump(3));
  while (t != h) { t = jump(t); h = jump(jump(h)); }
  int start = 3, len = 0;
  while (start != t) { start = jump(start); t = jump(t); }
  do { h = jump(h); len++; } while (h != start);
  cout << start << " " << len;
}
