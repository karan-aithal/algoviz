// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 1, 0, 0, 1, 1, 1, 0, 1, 1};
  int k = 1, zeros = 0, start = 0, best = 0;
  for (int end = 0; end < a.size(); ++end) {
    zeros += a[end] == 0;
    while (zeros > k) {
      zeros -= a[start] == 0;
      ++start;
    }
    best = max(best, end - start + 1);
  }
  cout << best;
}
