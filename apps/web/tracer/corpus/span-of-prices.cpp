// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
class Span {
  vector<pair<int, int>> s;
public:
  int next(int price) {
    int days = 1;
    while (!s.empty() && s.back().first <= price) { days += s.back().second; s.pop_back(); }
    s.emplace_back(price, days);
    return days;
  }
};
int main() { Span s; for (int p : {100, 80, 60, 70, 60, 75, 85}) cout << s.next(p) << ' '; }
