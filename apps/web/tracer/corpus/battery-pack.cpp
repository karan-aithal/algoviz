// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
bool lasts(const vector<int>& cells, int devices, long hours) {
  long sum = 0;
  for (int c : cells) sum += min<long>(c, hours);
  return sum >= devices * hours;
}
int main() {
  vector<int> cells = {3, 3, 3, 8};
  long lo = 1, hi = 17;
  while (lo < hi) {
    long mid = (lo + hi + 1) / 2;
    if (lasts(cells, 2, mid)) lo = mid; else hi = mid - 1;
  }
  cout << lo;
}
