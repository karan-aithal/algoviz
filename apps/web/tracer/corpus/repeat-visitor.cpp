// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, int> firstDay;
  vector<string> log = {"ann", "bob", "cid", "ann", "dee", "bob"};
  for (int d = 0; d < (int)log.size(); d++) {
    auto it = firstDay.find(log[d]);
    if (it != firstDay.end()) cout << log[d] << " back after " << d - it->second << '\n';
    else firstDay[log[d]] = d;
  }
}
