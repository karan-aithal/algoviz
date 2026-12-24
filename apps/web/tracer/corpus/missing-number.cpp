// expect: xor
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {3, 0, 1};
  int missing = nums.size();
  for (int i = 0; i < nums.size(); i++)
    missing ^= i ^ nums[i];
  cout << missing;
}
