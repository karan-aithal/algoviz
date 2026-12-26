// expect: 
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
class Stock {
  map<string, pair<int, double>> items;
public:
  void add(string n, int q, double p) { items[n].first += q; items[n].second = p; }
  bool sell(string n, int q) {
    auto it = items.find(n);
    if (it == items.end() || it->second.first < q) return false;
    it->second.first -= q;
    return true;
  }
  double worth() { double w = 0; for (auto& [n, x] : items) w += x.first * x.second; return w; }
};
int main() {
  Stock s;
  s.add("pen", 10, 1.5); s.add("pad", 4, 3);
  cout << s.sell("pen", 3) << s.sell("cup", 1) << s.sell("pad", 9) << " " << s.worth();
}
