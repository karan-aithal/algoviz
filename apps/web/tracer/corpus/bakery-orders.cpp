// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Order { string item; int qty; };
int main() {
  map<string, int> stock = {{"roll", 10}, {"cake", 2}, {"pie", 4}};
  vector<Order> orders = {{"roll", 4}, {"cake", 3}, {"pie", 4}, {"roll", 5}};
  for (auto& o : orders) {
    if (stock[o.item] < o.qty) { cout << "no " << o.item << '\n'; continue; }
    stock[o.item] -= o.qty;
  }
  for (auto& [i, n] : stock) cout << i << n << ' ';
}
