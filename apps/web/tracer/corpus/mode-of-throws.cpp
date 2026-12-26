// expect: frequency
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> throws = {4, 2, 6, 4, 4, 1, 2};
  unordered_map<int, int> times;
  int best = 0;
  for (int t : throws) {
    times[t] += 1;
    if (times[t] > times[best]) best = t;
  }
  cout << best << " x" << times[best];
}
