// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> steps = {1200, 3400, 560, 7800, 910};
  vector<int> total(steps.size());
  partial_sum(steps.begin(), steps.end(), total.begin());
  auto between = [&](int a, int b) { return total[b] - (a ? total[a - 1] : 0); };
  cout << between(1, 3) << " " << between(0, 4);
}
