// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a = 1, b = 1, n = 8;
  while (--n) {
    int c = a + b;
    a = b;
    b = c;
  }
  cout << b;
}
