// expect: dp
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> trips = {1, 4, 6, 7, 8, 20};
  int last = trips.back();
  vector<int> spend(last + 1);
  unordered_set<int> on(trips.begin(), trips.end());
  for (int day = 1; day <= last; day++) {
    if (!on.count(day)) { spend[day] = spend[day - 1]; continue; }
    spend[day] = min({spend[day - 1] + 2, spend[max(0, day - 7)] + 7, spend[max(0, day - 30)] + 15});
  }
  cout << spend[last];
}
