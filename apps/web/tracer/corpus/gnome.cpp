// expect: sorting:Insertion sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {34, 2, 10, -9, 7};
  int i = 0;
  while (i < a.size()) {
    if (i == 0 || a[i] >= a[i - 1]) i++;
    else {
      swap(a[i], a[i - 1]);
      i--;
    }
  }
  for (int x : a) cout << x << " ";
}
