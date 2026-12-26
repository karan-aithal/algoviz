// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> badge = {41, 17, 88, 23, 17, 90};
  unordered_set<int> used;
  for (int b : badge) {
    auto [where, fresh] = used.insert(b);
    if (!fresh) { cout << "twice: " << *where; break; }
  }
}
