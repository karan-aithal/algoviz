// expect: sorting:Comb sort
#include <bits/stdc++.h>
using namespace std;
void combSort(vector<int>& v) {
  int gap = v.size();
  bool moved = true;
  while (gap > 1 || moved) {
    gap = max(1, gap * 10 / 13);
    moved = false;
    for (size_t i = 0; i + gap < v.size(); i++) {
      if (v[i] > v[i + gap]) {
        swap(v[i], v[i + gap]);
        moved = true;
      }
    }
  }
}
int main() {
  vector<int> v = {8, 4, 1, 56, 3, -44, 23, -6, 28, 0};
  combSort(v);
  for (int x : v) cout << x << ' ';
}
