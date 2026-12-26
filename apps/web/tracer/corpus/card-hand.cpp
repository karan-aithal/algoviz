// expect: sorting:Insertion sort
#include <bits/stdc++.h>
using namespace std;
struct Card { char suit; int rank; };
int main() {
  deque<Card> pile = {{'h', 9}, {'s', 2}, {'d', 11}, {'c', 5}, {'h', 4}};
  vector<Card> hand;
  while (!pile.empty()) {
    Card c = pile.front(); pile.pop_front();
    auto spot = hand.begin();
    while (spot != hand.end() && spot->rank < c.rank) ++spot;
    hand.insert(spot, c);
  }
  for (auto& c : hand) cout << c.rank << c.suit << ' ';
}
