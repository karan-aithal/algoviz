// expect: dp
// allow: 
#include <bits/stdc++.h>
using namespace std;
int memo[8];
int climb(int n) {
  if (n <= 1) return 1;
  if (memo[n]) return memo[n];
  memo[n] = climb(n - 1) + climb(n - 2);
  return memo[n];
}
int main() {
  cout << climb(7);
}
