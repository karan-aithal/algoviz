// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> all;
void go(vector<int>& nums, int at, vector<int>& path) {
  all.push_back(path);
  for (int i = at; i < nums.size(); i++) {
    path.push_back(nums[i]);
    go(nums, i + 1, path);
    path.pop_back();
  }
}
int main() {
  vector<int> nums = {1, 2, 3};
  vector<int> path;
  go(nums, 0, path);
}
