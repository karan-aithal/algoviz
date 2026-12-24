// expect: interval-scheduling
#include <bits/stdc++.h>
using namespace std;
bool byEnd(const vector<int>& a, const vector<int>& b) { return a[1] < b[1]; }
int main() {
  vector<vector<int>> iv = {{1, 2}, {2, 3}, {3, 4}, {1, 3}, {2, 5}};
  sort(iv.begin(), iv.end(), byEnd);
  int removed = 0, end = iv[0][1];
  for (int i = 1; i < iv.size(); i++) {
    if (iv[i][0] < end) removed++;
    else end = iv[i][1];
  }
  cout << removed;
}
