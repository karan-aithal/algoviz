// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
  int i = m - 1, j = n - 1, k = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
    else nums1[k--] = nums2[j--];
  }
}
int main() {
  vector<int> a = {1, 4, 7, 9, 0, 0, 0}, b = {2, 5, 8};
  merge(a, 4, b, 3);
  for (int x : a) cout << x << " ";
}
