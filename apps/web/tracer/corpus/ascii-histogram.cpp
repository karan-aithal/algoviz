// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {3, 7, 2, 5};
  int high = *max_element(v.begin(), v.end());
  for (int row = high; row > 0; row--) {
    for (int x : v) cout << (x >= row ? "# " : "  ");
    cout << "\n";
  }
}
