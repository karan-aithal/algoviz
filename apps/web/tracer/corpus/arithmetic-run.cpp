// expect: dp
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {9, 4, 7, 2, 10, 5, 8};
  int n = a.size(), best = 0;
  vector<unordered_map<int, int>> len(n);
  for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++) {
      int d = a[i] - a[j];
      len[i][d] = len[j].count(d) ? len[j][d] + 1 : 2;
      best = max(best, len[i][d]);
    }
  cout << best;
}
