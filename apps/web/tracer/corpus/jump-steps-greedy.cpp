// expect: 
// allow: dp,running-best
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> jump = {2, 3, 1, 1, 4, 1, 2};
  int jumps = 0, currentEnd = 0, farthest = 0;
  for (int i = 0; i + 1 < (int)jump.size(); i++) {
    farthest = max(farthest, i + jump[i]);
    if (i == currentEnd) {
      jumps++;
      currentEnd = farthest;
    }
  }
  cout << jumps;
}
