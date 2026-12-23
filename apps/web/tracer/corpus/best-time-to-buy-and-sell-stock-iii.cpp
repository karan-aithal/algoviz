// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> prices = {3, 3, 5, 0, 0, 3, 1, 4};
  int buy1 = INT_MIN, sell1 = 0, buy2 = INT_MIN, sell2 = 0;
  for (int i = 0; i < prices.size(); i++) {
    buy1 = max(buy1, -prices[i]);
    sell1 = max(sell1, buy1 + prices[i]);
    buy2 = max(buy2, sell1 - prices[i]);
    sell2 = max(sell2, buy2 + prices[i]);
  }
  cout << sell2;
}
