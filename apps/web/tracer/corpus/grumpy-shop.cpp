// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> guests = {1, 0, 1, 2, 1, 1, 7, 5}, grumpy = {0, 1, 0, 1, 0, 1, 0, 1};
  int calm = 0, extra = 0, best = 0, m = 3;
  for (int i = 0; i < 8; i++) {
    if (!grumpy[i]) calm += guests[i];
    else extra += guests[i];
    if (i >= m && grumpy[i - m]) extra -= guests[i - m];
    best = max(best, extra);
  }
  cout << calm + best;
}
