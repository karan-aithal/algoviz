// expect: voting
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {2, 7, 7, 2, 7, 5, 7};
  int keep = 0, votes = 0;
  for (int x : a) {
    if (votes == 0) keep = x;
    if (x == keep) votes++;
    else votes--;
  }
  cout << keep;
}
