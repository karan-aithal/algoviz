// expect: sorting:Bucket sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<double> v = {0.42, 0.32, 0.77, 0.12, 0.93, 0.57};
  vector<vector<double>> b(5);
  for (double x : v) b[int(x * 5)].push_back(x);
  int k = 0;
  for (auto& c : b) {
    sort(c.begin(), c.end());
    for (double x : c) v[k++] = x;
  }
  for (double x : v) cout << x << " ";
}
