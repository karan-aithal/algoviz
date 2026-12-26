// expect: 
// allow: xor
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> piles = {3, 4, 5};
  int x = 0;
  for (int p : piles) x ^= p;
  if (!x) { cout << "lose"; return 0; }
  for (size_t i = 0; i < piles.size(); i++)
    if ((piles[i] ^ x) < piles[i]) { cout << "take " << piles[i] - (piles[i] ^ x) << " from " << i; break; }
}
