// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int home[] = {2, 1, 0, 3}, away[] = {1, 1, 2, 0};
  int points = 0, diff = 0;
  for (int g = 0; g < 4; g++) {
    diff += home[g] - away[g];
    points += home[g] > away[g] ? 3 : home[g] == away[g] ? 1 : 0;
  }
  cout << points << ' ' << diff;
}
