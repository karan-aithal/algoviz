// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Rgb { int r, g, b; Rgb operator+(const Rgb& o) const { return {(r + o.r) / 2, (g + o.g) / 2, (b + o.b) / 2}; } };
int main() {
  Rgb c{255, 0, 0};
  for (Rgb x : {Rgb{0, 0, 255}, Rgb{0, 255, 0}, Rgb{255, 255, 255}}) c = c + x;
  cout << c.r << ',' << c.g << ',' << c.b;
}
