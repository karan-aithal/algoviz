// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v;
  for (int i = 1; i <= 25; i += 2) v.push_back(i);
  for (int i = 1; i < v.size() && v[i] <= v.size(); i++) {
    int k = v[i];
    for (int j = k - 1; j < v.size(); j += k - 1) v.erase(v.begin() + j);
  }
  for (int x : v) cout << x << ' ';
}
