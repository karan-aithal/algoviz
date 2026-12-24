// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  double p[] = {4.5, 2.25, 9.0, 1.5, 3.75};
  for (int end = 4; end > 0; end--) {
    int lastSwap = 0;
    for (int k = 0; k < end; k++) {
      if (p[k + 1] < p[k]) {
        double hold = p[k];
        p[k] = p[k + 1];
        p[k + 1] = hold;
        lastSwap = k;
      }
    }
    end = lastSwap + 1;
  }
  for (double x : p) cout << x << " ";
}
