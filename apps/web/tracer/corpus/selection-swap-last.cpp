// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  double t[] = {3.2, 1.1, 9.8, 4.4, 7.6};
  for (int end = 4; end > 0; end--) {
    int big = 0;
    for (int i = 1; i <= end; i++) if (t[i] > t[big]) big = i;
    swap(t[big], t[end]);
  }
  for (double x : t) cout << x << " ";
}
