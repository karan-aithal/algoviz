// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> h = {0,1,0,2,1,0,1,3,2,1,2,1};
  int left = 0, right = h.size() - 1, lmax = 0, rmax = 0, water = 0;
  while (left < right) {
    if (h[left] < h[right]) { lmax = max(lmax, h[left]); water += lmax - h[left]; left++; }
    else { rmax = max(rmax, h[right]); water += rmax - h[right]; right--; }
  }
  cout << water;
}
