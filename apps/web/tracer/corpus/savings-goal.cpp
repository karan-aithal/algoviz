// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double have = 200, goal = 500;
  int months = 0;
  while (have < goal) {
    have = have * 1.01 + 40;
    months++;
  }
  cout << months << ' ' << have;
}
