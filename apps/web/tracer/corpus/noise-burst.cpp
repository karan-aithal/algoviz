// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<double> level = {1.5, 2.0, 4.5, 3.0, 0.5, 6.0, 5.5};
  const size_t span = 3;
  double run = accumulate(level.begin(), level.begin() + span, 0.0), top = run;
  for (size_t i = span; i < level.size(); ++i) {
    run += level[i] - level[i - span];
    if (run > top) top = run;
  }
  printf("%.2f", top / span);
}
