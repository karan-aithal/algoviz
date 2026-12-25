// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n = 3;
  vector<int> codes;
  for (int i = 0; i < (1 << n); i++) codes.push_back(i ^ (i >> 1));
  for (int c : codes) cout << bitset<3>(c) << " ";
}
