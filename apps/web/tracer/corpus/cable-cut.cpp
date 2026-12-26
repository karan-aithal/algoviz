// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> cables = {802, 743, 457, 539};
  int need = 11;
  long long ok = 0, bad = 803;
  while (bad - ok > 1) {
    long long len = (ok + bad) / 2, pieces = 0;
    for (int c : cables) pieces += c / len;
    if (pieces >= need) ok = len; else bad = len;
  }
  cout << ok;
}
