// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> items = {{2, 3}, {3, 4}, {4, 5}, {5, 8}};
  vector<int> best(9, 0);
  for (const auto& [w, v] : items)
    for (int c = 8; c >= w; --c)
      best[c] = std::max(best[c], best[c - w] + v);
  cout << best.back();
}
