// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
bool fits(const vector<int>& w, int days, int cap) {
  int used = 1, load = 0;
  for (int x : w) {
    if (load + x > cap) { used++; load = 0; }
    load += x;
  }
  return used <= days;
}
int main() {
  vector<int> w = {3, 2, 2, 4, 1, 4};
  int l = *max_element(w.begin(), w.end()), r = accumulate(w.begin(), w.end(), 0);
  while (l < r) {
    int m = midpoint(l, r);
    if (fits(w, 3, m)) r = m;
    else l = m + 1;
  }
  cout << l;
}
