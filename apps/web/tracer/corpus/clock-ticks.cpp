// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int h = 23, m = 58, s = 57;
  for (int i = 0; i < 8; i++) {
    if (++s == 60) { s = 0; if (++m == 60) { m = 0; h = (h + 1) % 24; } }
  }
  printf("%02d:%02d:%02d", h, m, s);
}
