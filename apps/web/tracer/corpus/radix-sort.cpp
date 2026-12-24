// expect: sorting:Radix sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {170, 45, 75, 90, 802, 24, 2, 66};
  for (int e = 1; 802 / e > 0; e *= 10) {
    vector<vector<int>> b(10);
    for (int x : a) b[x / e % 10].push_back(x);
    int k = 0;
    for (auto& row : b)
      for (int x : row) a[k++] = x;
  }
  for (int x : a) cout << x << " ";
}
