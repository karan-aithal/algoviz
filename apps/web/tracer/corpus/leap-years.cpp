// expect: 
#include <bits/stdc++.h>
using namespace std;
bool leap(int y) { return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0; }
int main() {
  int count = 0;
  for (int y = 1990; y <= 2010; y++) {
    if (leap(y)) {
      cout << y << " ";
      count++;
    }
  }
  cout << "total " << count;
}
