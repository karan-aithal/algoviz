// expect: union-find
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> group(7);
  for (int i = 0; i < 7; i++) group[i] = i;
  auto lead = [&](auto self, int x) -> int { return group[x] == x ? x : self(self, group[x]); };
  int pairs[][2] = {{0, 3}, {4, 5}, {3, 6}, {5, 4}, {1, 6}};
  int left = 7;
  for (auto& p : pairs) {
    int a = lead(lead, p[0]), b = lead(lead, p[1]);
    if (a != b) { group[a] = b; --left; }
  }
  cout << left;
}
