// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {8, 2, 4, 7, 6, 5, 9};
  int limit = 4;
  multiset<int> in;
  size_t l = 0, best = 0;
  for (int x : v) {
    in.insert(x);
    while (*in.rbegin() - *in.begin() > limit) in.erase(in.find(v[l++]));
    best = max(best, in.size());
  }
  cout << best;
}
