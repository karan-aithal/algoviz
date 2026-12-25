// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double t = 15, goal = 20, sum = 0, last = 5;
  for (int i = 0; i < 6; i++) {
    double e = goal - t;
    sum = min(10.0, sum + e);
    double push = max(0.0, 0.5 * e + 0.1 * sum + 0.05 * (e - last));
    last = e;
    t += push - 0.4;
  }
  cout << t;
}
