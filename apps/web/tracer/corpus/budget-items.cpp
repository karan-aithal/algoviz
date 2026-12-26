// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  struct Item { int cost, joy; } items[] = {{3, 4}, {4, 5}, {2, 3}, {5, 8}};
  const int money = 9;
  int best[money + 1] = {0};
  for (const Item& it : items)
    for (int m = money; m >= it.cost; --m)
      best[m] = max(best[m], best[m - it.cost] + it.joy);
  cout << best[money];
}
