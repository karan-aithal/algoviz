// expect: intervals
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
  vector<vector<int>> merge(vector<vector<int>>& in) {
    sort(in.begin(), in.end());
    vector<vector<int>> out = {in[0]};
    for (int i = 1; i < in.size(); i++) {
      if (in[i][0] <= out.back()[1]) out.back()[1] = max(out.back()[1], in[i][1]);
      else out.push_back(in[i]);
    }
    return out;
  }
};
int main() {
  vector<vector<int>> v = {{8, 10}, {1, 3}, {15, 18}, {2, 6}};
  for (auto& r : Solution().merge(v)) cout << r[0] << "-" << r[1] << " ";
}
