// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  unsigned s = 0b1011;
  for (int i = 0; i < 10; i++) {
    unsigned bit = (s ^ (s >> 1)) & 1;
    s = (s >> 1) | (bit << 3);
    cout << bit;
  }
}
