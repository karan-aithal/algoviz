// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int maxScore(vector<int>& cards, int k) {
  int n = cards.size(), size = n - k;
  int window = 0;
  for (int i = 0; i < size; i++) window += cards[i];
  int least = window, total = accumulate(cards.begin(), cards.end(), 0);
  for (int i = size; i < n; i++) {
    window += cards[i] - cards[i - size];
    least = min(least, window);
  }
  return total - least;
}
int main() {
  vector<int> c = {1, 2, 3, 4, 5, 6, 1};
  cout << maxScore(c, 3);
}
