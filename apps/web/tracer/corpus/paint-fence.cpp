// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int posts = 6, colours = 3;
  long same = 0, diff = colours;
  for (int p = 2; p <= posts; p++) {
    long next = (same + diff) * (colours - 1);
    same = diff;
    diff = next;
  }
  cout << same + diff;
}
