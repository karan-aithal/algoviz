// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {1, 2, 3, 4};
  int n = nums.size();
  vector<int> out(n, 1);
  int prefix = 1;
  for (int i = 0; i < n; i++) { out[i] = prefix; prefix *= nums[i]; }
  int suffix = 1;
  for (int i = n - 1; i >= 0; i--) { out[i] *= suffix; suffix *= nums[i]; }
  for (int x : out) cout << x << " ";
}
