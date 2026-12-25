// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 98765, s = 0;
  while (n || s > 9) {
    if (!n) { n = s; s = 0; }
    s += n % 10;
    n /= 10;
  }
  cout << s;
}
