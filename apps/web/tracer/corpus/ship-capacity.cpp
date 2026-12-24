// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
class Solution {
  int daysFor(vector<int>& w, int cap) {
    int days = 1, load = 0;
    for (int x : w) {
      if (load + x > cap) { days++; load = 0; }
      load += x;
    }
    return days;
  }
public:
  int shipWithinDays(vector<int>& w, int d) {
    int lo = *max_element(w.begin(), w.end());
    int hi = accumulate(w.begin(), w.end(), 0);
    while (lo < hi) {
      int mid = (lo + hi) >> 1;
      if (daysFor(w, mid) <= d) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }
};
int main() {
  vector<int> w = {1, 2, 3, 4, 5, 6, 7};
  cout << Solution().shipWithinDays(w, 3);
}
