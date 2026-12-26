// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<vector<int>> price(3, vector<int>(4));
  for (int r = 0; r < 3; r++)
    for (int s = 0; s < 4; s++) price[r][s] = 50 - r * 10 + (s == 1 || s == 2 ? 5 : 0);
  int total = 0;
  for (auto& r : price) total += accumulate(r.begin(), r.end(), 0);
  cout << total;
}
