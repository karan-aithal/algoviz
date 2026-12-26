// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
class Solution {
  vector<vector<int>> found;
  vector<int> pick;
  void go(int from, int left, int size) {
    if ((int)pick.size() == size) { if (left == 0) found.push_back(pick); return; }
    for (int d = from; d <= 9 && d <= left; d++) {
      pick.push_back(d);
      go(d + 1, left - d, size);
      pick.pop_back();
    }
  }
public:
  vector<vector<int>> combinationSum3(int size, int sum) { go(1, sum, size); return found; }
};
int main() { cout << Solution().combinationSum3(3, 9).size(); }
