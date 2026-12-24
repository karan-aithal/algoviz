// expect: sliding-window
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> f = {3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4};
  map<int, int> basket;
  int i = 0, most = 0;
  for (int j = 0; j < (int)f.size(); j++) {
    basket[f[j]]++;
    while (basket.size() > 2) {
      if (--basket[f[i]] == 0) basket.erase(f[i]);
      i++;
    }
    most = max(most, j - i + 1);
  }
  cout << most;
}
