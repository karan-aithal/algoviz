// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int width = 4;
  vector<pair<int, int>> b = {{1, 1}, {2, 3}, {2, 3}, {1, 1}, {1, 1}, {1, 1}, {1, 2}};
  vector<int> h(b.size() + 1, INT_MAX);
  h[0] = 0;
  for (size_t i = 1; i <= b.size(); ++i) {
    int room = width, tall = 0;
    for (size_t j = i; j > 0; --j) {
      room -= b[j - 1].first;
      if (room < 0) break;
      tall = max(tall, b[j - 1].second);
      h[i] = min(h[i], h[j - 1] + tall);
    }
  }
  cout << h.back();
}
