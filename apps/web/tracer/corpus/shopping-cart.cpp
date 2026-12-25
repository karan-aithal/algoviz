// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Product { string name; double price; int qty; };
class Cart {
  vector<Product> items;
public:
  void add(string n, double p, int q) { items.push_back({n, p, q}); }
  double price() {
    double sum = 0;
    for (auto& it : items) sum += it.price * it.qty;
    if (sum > 100) sum *= 0.9;
    return sum;
  }
};
int main() {
  Cart c;
  c.add("book", 12.5, 2);
  c.add("lamp", 45, 1);
  c.add("chair", 60, 1);
  cout << c.price();
}
