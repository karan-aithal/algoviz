// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> cars = {3, 1, 0, 2, 5, 0, 1, 1};
  int limit = 4, sum = 0, l = 0, best = 0, bestAt = 0;
  for (int r = 0; r < (int)cars.size(); r++) {
    sum += cars[r];
    while (sum > limit) sum -= cars[l++];
    if (r - l + 1 > best) best = r - l + 1, bestAt = l;
  }
  cout << bestAt << '+' << best;
}
