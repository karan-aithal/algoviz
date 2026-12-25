// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int secret = 37;
int answer(int g) { return g == secret ? 0 : g < secret ? 1 : -1; }
int main() {
  long low = 1, high = 100;
  int tries = 0;
  for (;;) {
    long g = low + ((high - low) >> 1);
    tries++;
    int a = answer(g);
    if (!a) break;
    a > 0 ? low = g + 1 : high = g - 1;
  }
  cout << tries;
}
