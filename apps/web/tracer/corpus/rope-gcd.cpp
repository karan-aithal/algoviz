// expect: gcd
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> ropes = {84, 36, 120};
  int g = 0;
  for (int r : ropes) {
    int a = g, b = r;
    while (a && b) (a > b ? a : b) %= min(a, b);
    g = a + b;
  }
  cout << g;
}
