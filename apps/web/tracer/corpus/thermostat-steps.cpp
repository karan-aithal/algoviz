// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> want = {20, 22, 18, 18, 25};
  int now = 20, energy = 0;
  for (size_t i = 1; i < want.size(); i++) {
    int diff = want[i] - want[i - 1];
    now += diff;
    energy += abs(diff) * (diff > 0 ? 2 : 1);
  }
  cout << now << ' ' << energy;
}
