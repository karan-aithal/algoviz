// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> h = {1, 11, 2, 10, 4, 5, 2, 1};
  int n = h.size();
  vector<int> up(n, 1), down(n, 1);
  for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) if (h[j] < h[i]) up[i] = max(up[i], up[j] + 1);
  for (int i = n - 1; i >= 0; i--) for (int j = n - 1; j > i; j--) if (h[j] < h[i]) down[i] = max(down[i], down[j] + 1);
  int top = 0;
  for (int i = 0; i < n; i++) top = max(top, up[i] + down[i] - 1);
  cout << top;
}
