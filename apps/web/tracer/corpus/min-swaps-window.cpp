// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 0, 1, 0, 1, 1, 0};
  int ones = accumulate(a.begin(), a.end(), 0), in = 0;
  for (int i = 0; i < ones; i++) in += a[i];
  int best = in;
  for (int left = 1; left + ones <= a.size(); left++) {
    in -= a[left - 1];
    in += a[left + ones - 1];
    best = max(best, in);
  }
  cout << ones - best;
}
