// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Meter {
  int cents = 0;
  int minutes() const { return cents / 25 * 15; }
  void coin(int c) { if (c == 5 || c == 10 || c == 25) cents += c; }
};
int main() { Meter m; for (int c : {25, 10, 3, 25, 5, 10}) m.coin(c); cout << m.minutes() << " " << m.cents; }
