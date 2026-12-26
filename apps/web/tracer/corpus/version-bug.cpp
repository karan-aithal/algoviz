// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  auto bad = [](int v) { return v >= 13; };
  int a = 1, b = 20;
  do {
    int m = a + (b - a) / 2;
    if (bad(m)) b = m;
    else a = m + 1;
  } while (a < b);
  cout << a;
}
