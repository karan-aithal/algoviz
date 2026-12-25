// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {16, 17, 4, 3, 5, 2};
  int big = INT_MIN;
  vector<int> lead;
  for (int i = a.size() - 1; i >= 0; i--) {
    if (a[i] > big) { big = a[i]; lead.push_back(big); }
  }
  for (int x : lead) cout << x << ' ';
}
