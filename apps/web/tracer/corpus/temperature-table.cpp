// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  for (int c = -10; c <= 40; c += 10) {
    double f = c * 9.0 / 5 + 32;
    cout << c << " C = " << f << " F" << endl;
  }
}
