// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
class NumArray {
  vector<long long> pre;
public:
  NumArray(const vector<int>& a) {
    pre.push_back(0);
    for (int v : a) pre.push_back(pre.back() + v);
  }
  long long sum(int l, int r) const { return pre[r + 1] - pre[l]; }
};
int main() {
  NumArray n({3, 0, -2, 6, -3, 2});
  cout << n.sum(0, 2) << " " << n.sum(2, 5);
}
