// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {10, 9, 2, 5, 3, 7, 101, 18}, tails;
  for (int x : a) {
    int lo = 0, hi = tails.size();
    while (lo < hi) {
      int mid = (lo + hi) / 2;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    if (lo == tails.size()) tails.push_back(x);
    else tails[lo] = x;
  }
  cout << tails.size();
}
