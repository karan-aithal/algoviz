// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> all;
void go(vector<int>& a, int k) {
  if (k == a.size()) {
    all.push_back(a);
    return;
  }
  for (int i = k; i < a.size(); i++) {
    swap(a[k], a[i]);
    go(a, k + 1);
    swap(a[k], a[i]);
  }
}
int main() {
  vector<int> a = {1, 2, 3};
  go(a, 0);
  cout << all.size();
}
