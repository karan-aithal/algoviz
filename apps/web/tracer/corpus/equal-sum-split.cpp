// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 1, 4, 2, 2, 5, 1};
  vector<long> pre(1, 0);
  for (int x : a) pre.push_back(pre.back() + x);
  long all = pre.back();
  for (size_t i = 1; i < pre.size(); i++)
    if (pre[i] * 2 == all) cout << "cut after " << i;
  cout << " " << pre[5] - pre[2];
}
