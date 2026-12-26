// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 4, 6, 9, 12}, b = {2, 4, 9, 10, 12}, c = {4, 5, 9, 12, 20};
  int i = 0, j = 0, k = 0;
  while (i < 5 && j < 5 && k < 5) {
    int top = max({a[i], b[j], c[k]});
    if (a[i] == top && b[j] == top && c[k] == top) { cout << top << " "; i++; j++; k++; continue; }
    if (a[i] < top) i++;
    if (b[j] < top) j++;
    if (c[k] < top) k++;
  }
}
