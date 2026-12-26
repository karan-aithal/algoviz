// expect: backtracking
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
void pick(const vector<string>& all, size_t from, vector<string>& on, int& count) {
  count++;
  for (size_t i = from; i < all.size(); ++i) {
    on.emplace_back(all[i]);
    pick(all, i + 1, on, count);
    on.pop_back();
  }
}
int main() { vector<string> on; int n = 0; pick({"ham", "corn", "olive"}, 0, on, n); cout << n; }
