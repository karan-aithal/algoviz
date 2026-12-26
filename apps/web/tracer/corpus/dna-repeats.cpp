// expect: sliding-window
// allow: hash-lookup,frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string dna = "ACGTACGTTACG";
  map<char, int> inside;
  int l = 0, best = 0;
  for (int r = 0; r < (int)dna.size(); ++r) {
    inside[dna[r]]++;
    while (inside[dna[r]] > 2) { inside[dna[l]]--; ++l; }
    best = max(best, r - l + 1);
  }
  cout << best;
}
