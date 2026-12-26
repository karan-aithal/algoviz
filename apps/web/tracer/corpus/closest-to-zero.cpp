// expect: two-pointers
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<double> t = {-8.5, 3.2, 6.1, -2.9, 7.7, -5};
  ranges::sort(t);
  size_t i = 0, j = t.size() - 1;
  double best = 1e9;
  while (i < j) {
    double s = t[i] + t[j];
    if (fabs(s) < fabs(best)) best = s;
    if (s < 0) i++; else j--;
  }
  cout << best;
}
