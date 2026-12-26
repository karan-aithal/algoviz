// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
int prices[] = {4, 3, 6, 2};
int budget = 9, best = 0;
bool take[4], keep[4];
void pick(int i, int spent) {
  if (spent > budget) return;
  if (i == 4) {
    if (spent > best) { best = spent; copy(take, take + 4, keep); }
    return;
  }
  for (bool t : {true, false}) {
    take[i] = t;
    pick(i + 1, spent + (t ? prices[i] : 0));
  }
  take[i] = false;
}
int main() { pick(0, 0); cout << best; for (bool k : keep) cout << k; }
