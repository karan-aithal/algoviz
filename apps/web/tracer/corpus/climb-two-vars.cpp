// expect: 
// allow: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a = 1, b = 1;
  for (int i = 2; i <= 9; i++) {
    int c = a + b;
    a = b;
    b = c;
  }
  cout << b;
}
