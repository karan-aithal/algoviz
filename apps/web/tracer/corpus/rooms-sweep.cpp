// expect: sweep-line
// allow: two-pointers,meeting-rooms,intervals,prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> talks = {{0, 30}, {5, 10}, {15, 20}, {9, 16}};
  vector<pair<int, int>> events;
  for (auto [s, e] : talks) { events.push_back({s, 1}); events.push_back({e, -1}); }
  sort(events.begin(), events.end());
  int open = 0, most = 0;
  for (auto [time, change] : events) { open += change; most = max(most, open); }
  cout << most;
}
