// expect: sliding-window
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
double best(const vector<int>& v, int k) {
  double sum = accumulate(v.begin(), v.begin() + k, 0.0), top = sum;
  for (size_t i = k; i < v.size(); i++) {
    sum = sum + v[i] - v[i - k];
    top = fmax(top, sum);
  }
  return top / k;
}
int main() { cout << best({1, 12, -5, -6, 50, 3, 9}, 4); }
