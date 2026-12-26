// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  long votes[6] = {12, 5, 0, 9, 4, 7}, run[6];
  long acc = 0;
  for (int h = 0; h < 6; h++) { acc += votes[h]; run[h] = acc; }
  int from = 2, to = 4;
  cout << run[to] - run[from - 1];
}
