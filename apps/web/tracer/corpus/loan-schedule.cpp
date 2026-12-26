// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double debt = 1000, rate = 0.01, pay = 250;
  int month = 0;
  while (debt > 0) {
    double interest = debt * rate;
    double part = min(pay, debt + interest);
    debt = debt + interest - part;
    month++;
    printf("%d %.2f %.2f\n", month, part, debt);
  }
}
