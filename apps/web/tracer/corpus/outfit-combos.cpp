// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
void dress(const vector<vector<string>>& drawers, size_t d, vector<string> worn) {
  if (d == drawers.size()) {
    for (auto& w : worn) cout << w << ' ';
    cout << '\n';
    return;
  }
  for (auto& item : drawers[d]) {
    worn.push_back(item);
    dress(drawers, d + 1, worn);
    worn.pop_back();
  }
}
int main() { dress({{"cap", "hat"}, {"tee"}, {"jeans", "skirt"}}, 0, {}); }
