// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> tasks = {7, 2, 5, 10, 8};
  int l = 10, r = 32;
  while (l < r) {
    int limit = (l + r) / 2, groups = 1, sum = 0;
    for (int t : tasks) {
      if (sum + t > limit) { groups++; sum = 0; }
      sum += t;
    }
    if (groups <= 2) r = limit;
    else l = limit + 1;
  }
  cout << l;
}
