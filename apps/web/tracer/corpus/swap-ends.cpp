// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {4, 8, 15, 16, 23, 42};
  int t = v[0];
  v[0] = v[5];
  v[5] = t;
  v.insert(v.begin() + 2, 99);
  v.erase(v.begin() + 4);
  for (int x : v) cout << x << " ";
}
