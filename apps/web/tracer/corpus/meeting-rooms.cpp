// expect: meeting-rooms
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int,int>> m = {{0, 30}, {5, 10}, {15, 20}, {8, 18}};
  sort(m.begin(), m.end());
  priority_queue<int, vector<int>, greater<int>> ends;
  size_t rooms = 0;
  for (auto [s, e] : m) {
    if (!ends.empty() && ends.top() <= s) ends.pop();
    ends.push(e);
    rooms = max(rooms, ends.size());
  }
  cout << rooms;
}
