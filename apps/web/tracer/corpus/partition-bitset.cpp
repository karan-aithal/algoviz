// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 5, 11, 5};
  int sum = 0;
  for (int x : a) sum += x;
  bitset<101> can;
  can[0] = 1;
  for (int x : a) can |= can << x;
  cout << (sum % 2 == 0 && can[sum / 2]);
}
