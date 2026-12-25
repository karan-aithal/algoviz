// expect: sorting:Quick sort
#include <bits/stdc++.h>
using namespace std;
vector<int> quick(vector<int> v) {
  if (v.size() <= 1) return v;
  int pivot = v[v.size() / 2];
  vector<int> less, same, more;
  for (int x : v) {
    if (x < pivot) less.push_back(x);
    else if (x == pivot) same.push_back(x);
    else more.push_back(x);
  }
  less = quick(less);
  more = quick(more);
  less.insert(less.end(), same.begin(), same.end());
  less.insert(less.end(), more.begin(), more.end());
  return less;
}
int main() {
  for (int x : quick({9, 4, 7, 1, 8, 2, 6})) cout << x << ' ';
}
