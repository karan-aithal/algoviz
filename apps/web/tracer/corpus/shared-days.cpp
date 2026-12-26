// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  int ann[] = {1, 3, 4, 7, 9}, bob[] = {2, 3, 7, 8, 9, 10};
  int i = 0, j = 0;
  while (i < 5 && j < 6) {
    int d = ann[i] - bob[j];
    if (d == 0) { cout << ann[i] << ' '; i++; j++; }
    else if (d < 0) i++;
    else j++;
  }
}
