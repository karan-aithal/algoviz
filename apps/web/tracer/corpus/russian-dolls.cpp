// expect: binary-search
// allow: dp,sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> env = {{5, 4}, {6, 4}, {6, 7}, {2, 3}, {7, 8}, {4, 6}};
  sort(env.begin(), env.end(), [](auto& a, auto& b) { return a.first < b.first || (a.first == b.first && a.second > b.second); });
  vector<int> tails;
  for (auto& [w, h] : env) {
    int l = 0, r = tails.size();
    while (l < r) { int m = (l + r) / 2; if (tails[m] < h) l = m + 1; else r = m; }
    if (l == (int)tails.size()) tails.push_back(h);
    else tails[l] = h;
  }
  cout << tails.size();
}
