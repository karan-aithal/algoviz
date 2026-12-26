// expect: sorting:Quick sort
#include <bits/stdc++.h>
using namespace std;
vector<int> qsorted(vector<int> v) {
  if (v.empty()) return v;
  int p = v.front();
  vector<int> small, big;
  copy_if(v.begin() + 1, v.end(), back_inserter(small), [p](int x) { return x < p; });
  copy_if(v.begin() + 1, v.end(), back_inserter(big), [p](int x) { return x >= p; });
  small = qsorted(small);
  big = qsorted(big);
  small.push_back(p);
  small.insert(small.end(), big.begin(), big.end());
  return small;
}
int main() { for (int x : qsorted({7, 2, 9, 4, 1, 8, 5})) cout << x << ' '; }
