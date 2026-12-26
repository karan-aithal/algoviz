// expect: 
#include <bits/stdc++.h>
using namespace std;
double tax(double income) {
  double bands[][2] = {{10000, 0.0}, {30000, 0.2}, {60000, 0.4}};
  double due = 0, from = 0;
  for (auto& b : bands) {
    if (income <= from) break;
    due += (min(income, b[0]) - from) * b[1];
    from = b[0];
  }
  return due;
}
int main() { for (double i : {8000.0, 25000.0, 50000.0}) cout << tax(i) << " "; }
