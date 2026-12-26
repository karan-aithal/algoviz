// expect: sorting:Heap sort
// allow: sorting:Sorting,sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {6, 2, 9, 1, 7, 4};
  make_heap(v.begin(), v.end());
  for (auto end = v.end(); end != v.begin(); --end) pop_heap(v.begin(), end);
  for (int x : v) cout << x << " ";
}
