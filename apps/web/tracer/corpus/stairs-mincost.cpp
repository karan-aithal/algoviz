// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> fee = {10, 15, 20, 5, 30};
  int n = fee.size();
  int best[8] = {};
  for (int i = 2; i <= n; i++) best[i] = min(best[i - 1] + fee[i - 1], best[i - 2] + fee[i - 2]);
  cout << best[n];
}
