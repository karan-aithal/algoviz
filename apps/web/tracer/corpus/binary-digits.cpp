// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 156;
  string bits;
  while (n > 0) {
    bits = char('0' + n % 2) + bits;
    n /= 2;
  }
  int ones = 0;
  for (char c : bits) ones += c == '1';
  cout << bits << " " << ones;
}
