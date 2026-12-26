// expect: 
#include <bits/stdc++.h>
using namespace std;
enum class State { Idle, Heating, Pouring, Done };
int main() {
  State s = State::Idle;
  int ml = 0, heat = 20;
  while (s != State::Done) {
    switch (s) {
      case State::Idle: s = State::Heating; break;
      case State::Heating: heat += 25; if (heat > 90) s = State::Pouring; break;
      case State::Pouring: ml += 50; if (ml == 200) s = State::Done; break;
      default: break;
    }
  }
  cout << ml << "ml at " << heat;
}
