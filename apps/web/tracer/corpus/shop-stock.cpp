// expect: 
#include <bits/stdc++.h>
using namespace std;
class Shop {
  map<string, int> stock;
public:
  void add(const string& what, int n) { stock[what] += n; }
  bool sell(const string& what, int n) {
    if (stock[what] < n) return false;
    stock[what] -= n;
    return true;
  }
  int rest() { int s = 0; for (auto& [k, n] : stock) s += n; return s; }
};
int main() {
  Shop s;
  s.add("pen", 10);
  s.add("cup", 4);
  s.sell("pen", 3);
  s.sell("cup", 9);
  cout << s.rest();
}
