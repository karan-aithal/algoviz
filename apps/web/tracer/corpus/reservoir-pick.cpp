// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  mt19937 rng(5);
  vector<int> stream = {10, 20, 30, 40, 50, 60};
  int kept = 0, seen = 0;
  for (int x : stream) {
    seen++;
    if (rng() % seen == 0) kept = x;
  }
  cout << kept;
}
