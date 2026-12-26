// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> noise = {3, 1, 2, 7, 1, 1, 2, 9, 1};
  int lo = 0, sum = 0, longest = 0;
  for (int hi = 0; hi < (int)noise.size(); hi++) {
    sum += noise[hi];
    while (sum > 7) { sum -= noise[lo]; lo++; }
    longest = max(longest, hi - lo + 1);
  }
  cout << longest;
}
