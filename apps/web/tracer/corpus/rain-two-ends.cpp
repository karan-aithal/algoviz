// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  int h[] = {4, 2, 0, 3, 2, 5};
  int *l = h, *r = h + 5;
  int lm = 0, rm = 0, water = 0;
  while (l < r) {
    if (*l < *r) {
      lm = max(lm, *l);
      water += lm - *l++;
    } else {
      rm = max(rm, *r);
      water += rm - *r--;
    }
  }
  cout << water;
}
