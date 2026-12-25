// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double mean = 0;
  int n = 0;
  for (double x : {4.0, 8.0, 6.0, 2.0}) mean += (x - mean) / ++n;
  cout << mean;
}
