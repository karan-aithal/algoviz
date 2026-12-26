// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, int> steps = {{"mon", 6000}, {"tue", 9500}, {"wed", 11000}, {"thu", 3000}};
  int goal = 8000, met = 0;
  for (auto& [day, n] : steps) {
    if (n >= goal) { met++; cout << day << " ok\n"; }
    else cout << day << " short by " << goal - n << '\n';
  }
  cout << met;
}
