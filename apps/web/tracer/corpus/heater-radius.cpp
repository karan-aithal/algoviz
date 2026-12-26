// expect: binary-search
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> homes = {1, 5, 9, 12}, heaters = {4, 10};
  auto warm = [&](int r) {
    for (int h : homes) {
      bool ok = false;
      for (int x : heaters) ok |= abs(x - h) <= r;
      if (!ok) return false;
    }
    return true;
  };
  int bad = -1, good = 20;
  while (good - bad > 1) { int r = (bad + good) / 2; (warm(r) ? good : bad) = r; }
  cout << good;
}
