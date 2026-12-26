// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  multiset<int> keep;
  for (int x : {7, 2, 9, 4, 11, 5, 8}) {
    keep.insert(x);
    if (keep.size() > 3) keep.erase(keep.begin());
  }
  cout << *keep.begin();
}
