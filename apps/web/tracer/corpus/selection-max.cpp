// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> cards = {29, 10, 14, 37, 13};
  for (int end = (int)cards.size() - 1; end > 0; --end) {
    int big = 0;
    for (int k = 1; k <= end; ++k) {
      if (cards[k] > cards[big]) big = k;
    }
    swap(cards[big], cards[end]);
  }
  for (int c : cards) cout << c << ' ';
}
