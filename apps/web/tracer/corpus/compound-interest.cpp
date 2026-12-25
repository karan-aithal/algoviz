// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double balance = 1000, rate = 0.05;
  int year = 0;
  while (balance < 1500) {
    balance += balance * rate;
    year++;
    printf("%d: %.2f\n", year, balance);
  }
}
