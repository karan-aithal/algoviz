// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, double> price = {{"pen", 1.5}, {"book", 12}, {"bag", 40}};
  vector<pair<string, int>> cart = {{"pen", 4}, {"bag", 1}};
  double total = 0;
  for (auto& [what, n] : cart) total += price[what] * n;
  if (total > 45) total *= 0.9;
  cout << total;
}
