// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> invoice = {1001, 1007, 1003, 1007, 1010};
  unordered_set<int> booked;
  for (int id : invoice)
    if (!booked.insert(id).second) { cout << "duplicate " << id; break; }
}
