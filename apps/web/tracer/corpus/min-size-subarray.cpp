// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {2, 3, 1, 2, 4, 3};
  int need = 7, start = 0, sum = 0, best = INT_MAX;
  for (int end = 0; end < a.size(); end++) {
    sum += a[end];
    while (sum >= need) {
      best = min(best, end - start + 1);
      sum -= a[start++];
    }
  }
  cout << best;
}
