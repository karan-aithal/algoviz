// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> rain = {4, 0, 7, 3, 9, 1}, upto;
  partial_sum(rain.begin(), rain.end(), back_inserter(upto));
  auto sum = [&](int a, int b) { return upto[b] - (a ? upto[a - 1] : 0); };
  cout << sum(1, 3) << ' ' << sum(0, 5) << ' ' << sum(4, 4);
}
