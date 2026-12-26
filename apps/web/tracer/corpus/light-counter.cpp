// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  bool lamp[10] = {};
  for (int step = 1; step <= 9; step++)
    for (int k = step; k <= 9; k += step) lamp[k] = !lamp[k];
  int on = 0;
  for (bool b : lamp) on += b;
  cout << on;
}
