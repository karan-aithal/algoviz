// expect: sorting:Shell sort
#include <bits/stdc++.h>
using namespace std;
void sortIt(vector<int>& v) {
  int gap = 1;
  while (gap < v.size() / 3) gap = 3 * gap + 1;
  for (; gap >= 1; gap /= 3) {
    for (int i = gap; i < v.size(); i++) {
      int x = v[i], j = i;
      while (j >= gap && v[j - gap] > x) {
        v[j] = v[j - gap];
        j -= gap;
      }
      v[j] = x;
    }
  }
}
int main() {
  vector<int> v = {9, 8, 3, 7, 5, 6, 4, 1, 2, 0, 11, 10};
  sortIt(v);
  for (int x : v) cout << x << " ";
}
