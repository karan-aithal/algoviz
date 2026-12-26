// expect: sliding-window
// allow: frequency,hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {1, 2, 2, 3, 1, 3, 2, 2, 1, 3};
  unordered_map<int, int> have;
  int start = 0;
  size_t best = v.size() + 1;
  for (int end = 0; end < (int)v.size(); end++) {
    have[v[end]]++;
    while (have.size() == 3) {
      best = min<size_t>(best, end - start + 1);
      if (--have[v[start]] == 0) have.erase(v[start]);
      start++;
    }
  }
  cout << best;
}
