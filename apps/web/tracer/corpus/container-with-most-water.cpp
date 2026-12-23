// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> height = {1, 8, 6, 2, 5, 4, 8, 3, 7};
  int left = 0, right = height.size() - 1, best = 0;
  while (left < right) {
    int area = min(height[left], height[right]) * (right - left);
    best = max(best, area);
    if (height[left] < height[right]) left++;
    else right--;
  }
  cout << best;
}
