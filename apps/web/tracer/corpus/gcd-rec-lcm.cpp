// expect: gcd
#include <bits/stdc++.h>
using namespace std;
int g(int a, int b) { return b ? g(b, a % b) : a; }
int main() {
  int l = 1;
  for (int x : {48, 180, 35}) l = l / g(l, x) * x;
  cout << l << ' ' << g(252, 105);
}
