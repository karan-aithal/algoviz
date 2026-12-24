// expect: dp
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
  int climbStairs(int n) {
    vector<int> f(n + 2);
    f[0] = f[1] = 1;
    for (int i = 2; i <= n; ++i) {
      f[i] = f[i - 1] + f[i - 2];
    }
    return f[n];
  }
};
int main() { cout << Solution().climbStairs(7); }
