// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int left = 95;
  while (left > 0) {
    int m = left / 60, s = left % 60;
    printf("%d:%02d\n", m, s);
    left -= 10;
  }
}
