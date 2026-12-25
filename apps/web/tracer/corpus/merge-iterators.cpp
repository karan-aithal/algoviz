// expect: sorting:Merge sort
#include <bits/stdc++.h>
using namespace std;
template <class It>
void mergeSort(It b, It e) {
  if (e - b < 2) return;
  It m = b + (e - b) / 2;
  mergeSort(b, m);
  mergeSort(m, e);
  vector<int> t;
  merge(b, m, m, e, back_inserter(t));
  copy(t.begin(), t.end(), b);
}
int main() {
  vector<int> v{6, 5, 3, 1, 8, 7, 2, 4};
  mergeSort(v.begin(), v.end());
  for (int x : v) cout << x << ' ';
}
