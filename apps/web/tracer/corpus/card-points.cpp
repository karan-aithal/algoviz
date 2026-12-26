// expect: sliding-window
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> cards = {1, 2, 3, 4, 5, 6, 1};
  int k = 3, n = cards.size(), take = 0;
  for (int i = 0; i < k; i++) take += cards[i];
  int best = take;
  for (int i = 0; i < k; i++) {
    take -= cards[k - 1 - i];
    take += cards[n - 1 - i];
    best = max(best, take);
  }
  cout << best;
}
