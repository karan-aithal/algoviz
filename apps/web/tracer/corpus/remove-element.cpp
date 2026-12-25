// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int removeElement(vector<int>& nums, int val) {
  int keep = 0;
  for (int x : nums)
    if (x != val) nums[keep++] = x;
  return keep;
}
int main() {
  vector<int> v = {3, 2, 2, 3, 4, 3, 5};
  int n = removeElement(v, 3);
  for (int i = 0; i < n; i++) cout << v[i] << ' ';
}
