// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int x = 12345, y = 0;
  while (x > 0) {
    y = y * 10 + x % 10;
    x /= 10;
  }
  cout << y;
}
