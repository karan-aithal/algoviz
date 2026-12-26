// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<double> want = {1, 2, 3, 4}, got = {1.1, 1.8, 3.3, 3.9};
  double err = 0, worst = 0;
  for (size_t i = 0; i < want.size(); i++) {
    double d = want[i] - got[i];
    err += d * d;
    worst = max(worst, abs(d));
  }
  cout << sqrt(err / want.size()) << ' ' << worst;
}
