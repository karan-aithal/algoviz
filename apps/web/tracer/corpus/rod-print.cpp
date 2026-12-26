// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int price[] = {0, 1, 5, 8, 9, 10, 17};
  int best[7] = {0}, first[7] = {0};
  for (int len = 1; len <= 6; len++)
    for (int cut = 1; cut <= len; cut++)
      if (price[cut] + best[len - cut] > best[len]) {
        best[len] = price[cut] + best[len - cut];
        first[len] = cut;
      }
  cout << best[6];
  for (int l = 6; l > 0; l -= first[l]) cout << " " << first[l];
}
