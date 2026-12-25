// expect: 
#include <bits/stdc++.h>
using namespace std;
enum Light { RED, GREEN, YELLOW };
int main() {
  Light now = RED;
  int left = 3, cars = 0;
  for (int t = 0; t < 15; t++) {
    if (now == GREEN) cars += 2;
    if (--left == 0) {
      now = now == RED ? GREEN : now == GREEN ? YELLOW : RED;
      left = now == YELLOW ? 1 : 3;
    }
  }
  cout << cars;
}
