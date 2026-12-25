// expect: sorting:Insertion sort
#include <bits/stdc++.h>
using namespace std;
struct Card { int rank; char suit; };
int main() {
  Card hand[] = {{7, 'h'}, {2, 's'}, {9, 'd'}, {4, 'c'}, {3, 'h'}};
  for (int i = 1; i < 5; i++) {
    Card c = hand[i];
    int j = i - 1;
    while (j >= 0 && hand[j].rank > c.rank) {
      hand[j + 1] = hand[j];
      j--;
    }
    hand[j + 1] = c;
  }
  for (Card c : hand) cout << c.rank << c.suit << ' ';
}
