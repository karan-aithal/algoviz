// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int skip = 0, take = 0;
  for (int x : {2, 7, 9, 3, 1}) {
    int best = max(skip, take);
    take = skip + x;
    skip = best;
  }
  cout << max(skip, take);
}
