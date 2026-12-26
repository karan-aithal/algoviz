// expect: sorting:Insertion sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  deque<int> hand = {7, 3, 9, 2, 5};
  for (size_t i = 1; i < hand.size(); i++) {
    int card = hand[i];
    size_t j = i;
    for (; j > 0 && hand[j - 1] > card; j--) hand[j] = hand[j - 1];
    hand[j] = card;
  }
  for (int c : hand) cout << c << " ";
}
