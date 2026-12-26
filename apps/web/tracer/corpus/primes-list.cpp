// expect: sieve
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 30;
  set<int> left;
  for (int i = 2; i <= n; i++) left.insert(i);
  for (int p = 2; p * p <= n; p++)
    if (left.count(p)) for (int m = p * p; m <= n; m += p) left.erase(m);
  for (int p : left) cout << p << ' ';
}
