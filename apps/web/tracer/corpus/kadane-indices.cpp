// expect: kadane
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
  int sum = 0, best = INT_MIN, start = 0, s = 0, e = 0;
  for (int i = 0; i < a.size(); i++) {
    sum += a[i];
    if (sum > best) { best = sum; s = start; e = i; }
    if (sum < 0) { sum = 0; start = i + 1; }
  }
  cout << best << " [" << s << "," << e << "]";
}
