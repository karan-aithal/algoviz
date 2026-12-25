// expect: meeting-rooms
// allow: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int, int>> m = {{0, 30}, {5, 10}, {15, 20}, {16, 40}};
  sort(m.begin(), m.end());
  priority_queue<int, vector<int>, greater<>> ends;
  size_t rooms = 0;
  for (auto [a, b] : m) {
    while (!ends.empty() && ends.top() <= a) ends.pop();
    ends.push(b);
    rooms = max(rooms, ends.size());
  }
  cout << rooms;
}
