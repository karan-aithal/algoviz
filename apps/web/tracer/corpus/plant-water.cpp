// expect: 
#include <bits/stdc++.h>
using namespace std;
class Plant {
  string name; int water = 5;
public:
  Plant(string n) : name(n) {}
  void day(bool rain) { water += rain ? 3 : -2; if (water < 0) water = 0; }
  bool dry() const { return water == 0; }
  string text() const { return name + " " + to_string(water); }
};
int main() {
  vector<Plant> bed = {Plant("rose"), Plant("fern")};
  for (bool rain : {false, false, true, false})
    for (auto& p : bed) p.day(rain);
  for (auto& p : bed) cout << p.text() << (p.dry() ? " dry" : "") << '\n';
}
