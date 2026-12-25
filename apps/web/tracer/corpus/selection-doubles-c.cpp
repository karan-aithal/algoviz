// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
void sortUp(double* x, int n) {
  for (int start = 0; start < n - 1; ++start) {
    int smallest = start;
    for (int k = start + 1; k < n; ++k)
      if (x[k] < x[smallest]) smallest = k;
    if (smallest != start) {
      double keep = x[start];
      x[start] = x[smallest];
      x[smallest] = keep;
    }
  }
}
int main() {
  double x[] = {2.5, 1.25, 9.75, 0.5, 4.0};
  sortUp(x, 5);
  for (double d : x) cout << d << " ";
}
