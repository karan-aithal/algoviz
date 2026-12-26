// expect: 
#include <bits/stdc++.h>
using namespace std;
class Battery {
  double charge = 50;
public:
  void use(double x) { charge = max(0.0, charge - x); }
  void fill(double x) { charge = min(100.0, charge + x); }
  double level() const { return charge; }
};
int main() {
  Battery b;
  for (int hour = 0; hour < 6; hour++) { if (hour % 2) b.fill(35); else b.use(20); cout << b.level() << " "; }
}
