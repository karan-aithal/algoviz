// expect: sliding-window
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  int rain[12] = {4, 0, 7, 3, 9, 1, 2, 8, 6, 0, 5, 3};
  int week = 0, wettest = 0, start = 0;
  for (int d = 0; d < 12; d++) {
    week += rain[d];
    if (d >= 4) week -= rain[d - 4];
    if (d >= 3 && week > wettest) { wettest = week; start = d - 3; }
  }
  cout << "days " << start << ".." << start + 3 << ": " << wettest << endl;
}
