// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
int n = 4, found = 0;
vector<int> col;
bool safe(int c) {
  int r = col.size();
  for (int i = 0; i < r; i++)
    if (col[i] == c || abs(col[i] - c) == r - i) return false;
  return true;
}
void place() {
  if (col.size() == n) {
    found++;
    return;
  }
  for (int c = 0; c < n; c++) {
    if (!safe(c)) continue;
    col.push_back(c);
    place();
    col.pop_back();
  }
}
int main() {
  place();
  cout << found;
}
