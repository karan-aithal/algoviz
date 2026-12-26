// expect: two-pointers
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> w = {4, 1, 9, 6, 3, 8};
  sort(w.begin(), w.end());
  auto lo = w.begin(), hi = prev(w.end());
  while (lo < hi) {
    int s = *lo + *hi;
    if (s == 10) { cout << *lo++ << "+" << *hi-- << " "; }
    else if (s < 10) ++lo;
    else --hi;
  }
}
