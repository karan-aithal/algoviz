// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int joy[4][3] = {{10, 40, 70}, {20, 50, 80}, {30, 60, 90}, {15, 5, 25}};
  int a = 0, b = 0, c = 0;
  for (auto& d : joy) {
    int x = d[0] + max(b, c), y = d[1] + max(a, c), z = d[2] + max(a, b);
    a = x; b = y; c = z;
  }
  cout << max({a, b, c});
}
