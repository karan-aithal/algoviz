// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> h = {1, 3, 4, 6, 8, 11, 15};
  int i = 0, j = (int)h.size() - 1, target = 14, pairs = 0;
  while (i < j) {
    int s = h[i] + h[j];
    if (s > target) j--;
    else {
      if (s == target) pairs++;
      i++;
    }
  }
  cout << pairs;
}
