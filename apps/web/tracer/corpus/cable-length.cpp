// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
bool enough(const vector<double>& rods, double len, int pieces) {
  int made = 0;
  for (double r : rods) made += int(r / len);
  return made >= pieces;
}
int main() {
  vector<double> rods = {8.02, 7.43, 4.57, 5.39};
  double small = 0, large = 10;
  for (int round = 0; round < 30; round++) {
    double guess = (small + large) / 2;
    if (enough(rods, guess, 11)) small = guess; else large = guess;
  }
  printf("%.2f\n", small);
}
