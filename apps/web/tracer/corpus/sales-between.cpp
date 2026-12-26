// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
class Report {
  map<int, long> upTo;
public:
  Report(vector<pair<int, int>> days) {
    long sum = 0;
    for (auto [d, v] : days) upTo[d] = sum += v;
  }
  long before(int d) { auto it = upTo.lower_bound(d); return it == upTo.begin() ? 0 : prev(it)->second; }
  long between(int a, int b) { return before(b + 1) - before(a); }
};
int main() {
  Report r({{1, 10}, {3, 5}, {4, 20}, {8, 1}, {9, 7}});
  cout << r.between(2, 8) << ' ' << r.between(1, 3);
}
