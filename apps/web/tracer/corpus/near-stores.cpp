// expect: top-k
#include <bits/stdc++.h>
using namespace std;
struct Store { string name; double km; bool operator<(const Store& o) const { return km < o.km; } };
int main() {
  vector<Store> all = {{"north", 4.2}, {"east", 1.1}, {"mall", 9.0}, {"dock", 2.5}, {"park", 0.7}};
  priority_queue<Store> keep;
  size_t k = 2;
  for (const Store& s : all) {
    if (keep.size() < k) keep.push(s);
    else if (s < keep.top()) { keep.pop(); keep.push(s); }
  }
  while (keep.size()) { cout << keep.top().name << ' '; keep.pop(); }
}
