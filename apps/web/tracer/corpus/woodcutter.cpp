// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  long long need = 20;
  vector<int> trees = {20, 15, 10, 17, 26};
  long long lo = 0, hi = 30;
  while (lo + 1 < hi) {
    long long cut = (lo + hi) / 2, wood = 0;
    for (int t : trees) wood += max(0LL, t - cut);
    if (wood >= need) lo = cut; else hi = cut;
  }
  cout << lo;
}
