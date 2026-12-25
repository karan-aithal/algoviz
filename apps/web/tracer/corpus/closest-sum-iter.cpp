// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {1, 3, 4, 7, 10, 12};
  auto a = v.begin(), b = prev(v.end());
  int best = 1000;
  while (a != b) {
    int s = *a + *b;
    if (abs(s - 15) < abs(best - 15)) best = s;
    if (s < 15) ++a;
    else --b;
  }
  cout << best;
}
