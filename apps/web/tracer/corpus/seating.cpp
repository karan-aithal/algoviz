// expect: backtracking
// allow: dfs,every-order
#include <bits/stdc++.h>
using namespace std;
int total = 0;
void seat(vector<int>& row, vector<bool>& taken, int people) {
  if ((int)row.size() == people) { total++; return; }
  for (int p = 0; p < people; p++) {
    if (taken[p] || (!row.empty() && abs(row.back() - p) == 1)) continue;
    taken[p] = true;
    row.push_back(p);
    seat(row, taken, people);
    row.pop_back();
    taken[p] = false;
  }
}
int main() {
  vector<int> row;
  vector<bool> taken(4);
  seat(row, taken, 4);
  cout << total;
}
