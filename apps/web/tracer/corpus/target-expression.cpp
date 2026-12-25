// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 2, 3, 4};
  vector<string> found;
  function<void(int, int, string)> go = [&](int i, int sum, string expr) {
    if (i == a.size()) {
      if (sum == 4) found.push_back(expr);
      return;
    }
    go(i + 1, sum + a[i], expr + "+" + to_string(a[i]));
    go(i + 1, sum - a[i], expr + "-" + to_string(a[i]));
  };
  go(0, 0, "");
  for (auto& f : found) cout << f << "\n";
}
