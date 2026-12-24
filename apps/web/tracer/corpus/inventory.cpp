// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Item { string name; int qty; double price; };
int main() {
  vector<Item> shelf = {{"pen", 10, 1.5}, {"book", 3, 12.0}, {"lamp", 0, 30.0}};
  double total = 0;
  string low;
  for (const auto& it : shelf) {
    total += it.qty * it.price;
    if (it.qty < 5) low += it.name + ",";
  }
  cout << total << " " << low;
}
