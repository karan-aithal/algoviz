// expect: prefix-sum
// allow: hash-lookup,frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 4, -7, 1, 3, 3, 1, -4};
  int k = 7, sum = 0, hits = 0;
  map<int, int> times{{0, 1}};
  for (int x : a) {
    sum += x;
    if (times.count(sum - k)) hits += times[sum - k];
    ++times[sum];
  }
  cout << hits;
}
