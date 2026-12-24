// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {2, 3, 1, 1, 4};
  vector<bool> reach(5, false);
  reach[0] = true;
  for (int i = 1; i < 5; i++) {
    for (int j = 0; j < i; j++) {
      if (reach[j] && j + a[j] >= i) {
        reach[i] = true;
        break;
      }
    }
  }
  cout << reach[4];
}
