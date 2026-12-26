// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> w = {"flower", "flow", "flight"};
  string p = w[0];
  for (auto& s : w) while (s.compare(0, p.size(), p) != 0) p.pop_back();
  cout << p;
}
