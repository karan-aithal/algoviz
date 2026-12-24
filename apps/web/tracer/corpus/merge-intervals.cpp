// expect: intervals
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> in = {{1,3},{2,6},{8,10},{15,18}};
  sort(in.begin(), in.end());
  vector<vector<int>> out;
  for (auto& iv : in) {
    if (!out.empty() && iv[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], iv[1]);
    else out.push_back(iv);
  }
  cout << out.size();
}
