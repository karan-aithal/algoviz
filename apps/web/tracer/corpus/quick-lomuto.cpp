// expect: sorting:Quick sort
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int part(vector<int>& a, int lo, int hi) {
  int pivot = a[hi];
  int i = lo - 1;
  for (int j = lo; j < hi; j++) {
    if (a[j] <= pivot) {
      i++;
      swap(a[i], a[j]);
    }
  }
  swap(a[i + 1], a[hi]);
  return i + 1;
}
void sortIt(vector<int>& a, int lo, int hi) {
  if (lo < hi) {
    int p = part(a, lo, hi);
    sortIt(a, lo, p - 1);
    sortIt(a, p + 1, hi);
  }
}
int main() {
  vector<int> a = {10, 7, 8, 9, 1, 5, 3};
  sortIt(a, 0, 6);
  for (int x : a) cout << x << " ";
}
