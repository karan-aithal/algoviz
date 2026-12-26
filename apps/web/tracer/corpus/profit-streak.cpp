// expect: kadane
// allow: dp
#include <bits/stdc++.h>
using namespace std;
pair<int, int> stretch(const vector<int>& v) {
  int sum = 0, from = 0, best = v[0], at = 0;
  for (int i = 0; i < (int)v.size(); i++) {
    if (sum < 0) { sum = 0; from = i; }
    sum += v[i];
    if (sum > best) { best = sum; at = from; }
  }
  return {best, at};
}
int main() {
  auto [b, at] = stretch({3, -5, 4, -1, 2, 1, -6, 4});
  cout << b << '@' << at;
}
