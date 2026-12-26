// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double rate = 1.08;
  for (int euro = 10; euro <= 60; euro += 10) {
    double usd = euro * rate, fee = usd > 50 ? 0 : 1.5;
    printf("%d %.2f\n", euro, usd - fee);
  }
}
