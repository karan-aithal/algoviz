// expect: 
#include <bits/stdc++.h>
using namespace std;
enum State { IDLE, PAID, DONE };
int main() {
  State s = IDLE;
  int coins = 0, sold = 0;
  for (int c : {5, 10, 5, 10, 10}) {
    switch (s) {
      case IDLE: coins = c; s = c >= 15 ? DONE : PAID; break;
      case PAID: coins += c; if (coins >= 15) s = DONE; break;
      case DONE: break;
    }
    if (s == DONE) { sold++; coins = 0; s = IDLE; }
  }
  cout << sold;
}
