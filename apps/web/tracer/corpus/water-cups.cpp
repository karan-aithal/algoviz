// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int fill(vector<int>& plants, int cap) {
  int a = 0, b = plants.size() - 1, refills = 0, left = cap, right = cap;
  while (a < b) {
    if (left < plants[a]) { left = cap; refills++; }
    if (right < plants[b]) { right = cap; refills++; }
    left -= plants[a++];
    right -= plants[b--];
  }
  if (a == b && max(left, right) < plants[a]) refills++;
  return refills;
}
int main() { vector<int> p = {2, 2, 3, 3, 1}; cout << fill(p, 4); }
