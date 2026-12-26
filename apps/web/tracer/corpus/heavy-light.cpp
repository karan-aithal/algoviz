// expect: two-pointers
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> kg = {90, 45, 60, 75, 30, 55};
  sort(kg.rbegin(), kg.rend());
  int trips = 0;
  for (int big = 0, small = kg.size() - 1; big <= small; big++) {
    if (big != small && kg[big] + kg[small] <= 120) small--;
    trips++;
  }
  cout << trips;
}
