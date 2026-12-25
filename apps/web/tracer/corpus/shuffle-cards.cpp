// expect: shuffle
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> deck(10);
  iota(deck.begin(), deck.end(), 1);
  mt19937 gen(42);
  for (int i = deck.size() - 1; i > 0; i--) {
    int j = gen() % (i + 1);
    swap(deck[i], deck[j]);
  }
  for (int c : deck) cout << c << ' ';
}
