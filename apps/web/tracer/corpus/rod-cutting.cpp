// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int price[] = {0, 1, 5, 8, 9, 10, 17};
  int n = 6;
  int r[7] = {0};
  for (int len = 1; len <= n; len++) {
    int q = INT_MIN;
    for (int cut = 1; cut <= len; cut++) {
      q = max(q, price[cut] + r[len - cut]);
    }
    r[len] = q;
  }
  cout << r[n];
}
