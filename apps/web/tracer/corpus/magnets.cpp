// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> pos = {1, 2, 8, 4, 9, 15};
  sort(pos.begin(), pos.end());
  int balls = 3, ok = 0, bad = pos.back() - pos[0] + 1;
  while (bad - ok > 1) {
    int gap = (ok + bad) >> 1, placed = 1, last = pos[0];
    for (int p : pos) if (p - last >= gap) { placed++; last = p; }
    (placed >= balls ? ok : bad) = gap;
  }
  cout << ok;
}
