// expect: binary-search
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 3, 5, 7, 9};
  int lo = 0, hi = a.size() - 1;
  while (lo <= hi) {
    int mid = (lo + hi) / 2;
    if (a[mid] == 5) { cout << mid; break; }
    if (a[mid] < 5) lo = mid + 1;
    else hi = mid - 1;
  }
}
