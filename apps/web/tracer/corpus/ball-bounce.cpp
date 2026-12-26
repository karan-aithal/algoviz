// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double h = 10, travelled = 0;
  int bounces = 0;
  while (h > 1) {
    travelled += h;
    h *= 0.6;
    travelled += h;
    bounces++;
  }
  cout << bounces << " " << travelled;
}
