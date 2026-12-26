// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int daysFor(vector<int>& load, int cap) {
  int days = 1, now = 0;
  for (int x : load) { if (now + x > cap) { days++; now = 0; } now += x; }
  return days;
}
int main() {
  vector<int> load = {3, 2, 2, 4, 1, 4};
  int low = *max_element(load.begin(), load.end()), high = accumulate(load.begin(), load.end(), 0), answer = high;
  while (low <= high) {
    int cap = low + (high - low) / 2;
    if (daysFor(load, cap) <= 3) { answer = cap; high = cap - 1; }
    else low = cap + 1;
  }
  cout << answer;
}
