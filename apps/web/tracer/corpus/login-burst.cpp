// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> at = {1, 4, 5, 6, 30, 31, 33, 34, 35, 90};
  size_t old = 0, most = 0;
  for (size_t now = 0; now < at.size(); ++now) {
    while (at[now] - at[old] > 5) ++old;
    most = max(most, now - old + 1);
  }
  cout << most;
}
