// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Vec { double x, y; Vec operator+(Vec o) const { return {x + o.x, y + o.y}; } Vec operator*(double k) const { return {x * k, y * k}; } };
int main() {
  Vec pos{0, 0}, vel{1, 2}, pull{0, -0.5};
  for (int t = 0; t < 6; t++) {
    pos = pos + vel;
    vel = vel + pull;
  }
  cout << pos.x << "," << pos.y;
}
