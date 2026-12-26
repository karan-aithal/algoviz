// expect: sieve
#include <bits/stdc++.h>
using namespace std;
int main() {
  constexpr int N = 40;
  bitset<N + 1> comp;
  for (int i = 2; i <= N; ++i) {
    if (comp[i]) continue;
    cout << i << ' ';
    for (int j = i * i; j <= N; j += i) comp.set(j);
  }
}
