// expect: 
#include <bits/stdc++.h>
using namespace std;
class Lift {
  int floor = 0, moved = 0;
  vector<int> stops;
public:
  void call(int f) { stops.push_back(f); }
  int run() {
    for (int f : stops) { moved += abs(f - floor); floor = f; }
    stops.clear();
    return moved;
  }
};
int main() { Lift l; l.call(4); l.call(1); l.call(6); cout << l.run(); }
