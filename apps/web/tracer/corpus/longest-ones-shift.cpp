// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 1, 0, 0, 1, 1, 1, 0, 1};
  int k = 1, i = 0, j = 0;
  for (; j < a.size(); j++) {
    k -= 1 - a[j];
    if (k < 0) k += 1 - a[i++];
  }
  cout << j - i;
}
