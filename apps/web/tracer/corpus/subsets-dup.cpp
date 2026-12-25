// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
class Solution {
  vector<vector<int>> res;
  vector<int> path;
  void go(const vector<int>& a, int i) {
    res.push_back(path);
    for (int j = i; j < a.size(); j++) {
      if (j > i && a[j] == a[j - 1]) continue;
      path.push_back(a[j]);
      go(a, j + 1);
      path.pop_back();
    }
  }
public:
  vector<vector<int>> subsetsWithDup(vector<int> a) {
    sort(a.begin(), a.end());
    go(a, 0);
    return res;
  }
};
int main() { cout << Solution().subsetsWithDup({2, 1, 2}).size(); }
