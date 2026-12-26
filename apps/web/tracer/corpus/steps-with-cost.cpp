// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  array<int, 6> toll = {10, 15, 20, 5, 25, 5};
  int one = 0, two = 0;
  for (int i = 2; i <= 6; i++) {
    int now = min(one + toll[i - 1], two + toll[i - 2]);
    two = one;
    one = now;
  }
  cout << one;
}
