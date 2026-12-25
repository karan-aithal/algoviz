// expect: 
// allow: sorting:Selection sort,sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 6, 1, 5, 2, 4};
  for (int size = a.size(); size > 1; size--) {
    int big = max_element(a.begin(), a.begin() + size) - a.begin();
    reverse(a.begin(), a.begin() + big + 1);
    reverse(a.begin(), a.begin() + size);
  }
  for (int x : a) cout << x << " ";
}
