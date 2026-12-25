// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {2, 0, 2, 1, 1, 0};
  int z = count_if(a.begin(), a.end(), [](int x) { return x == 0; }), o = count_if(a.begin(), a.end(), [](int x) { return x == 1; });
  for (int i = 0; i < a.size(); i++) a[i] = i < z ? 0 : i < z + o ? 1 : 2;
  for (int x : a) cout << x;
}
