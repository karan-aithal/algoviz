// expect: 
#include <bits/stdc++.h>
using namespace std;
class Heater {
  double temp = 15, target = 20;
  bool on = false;
public:
  void tick() {
    if (temp < target - 1) on = true;
    if (temp > target + 1) on = false;
    temp += on ? 1.5 : -0.8;
  }
  double now() const { return temp; }
};
int main() {
  Heater h;
  for (int m = 0; m < 12; m++) h.tick();
  cout << h.now();
}
