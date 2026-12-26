// expect: sorting:Heap sort
#include <bits/stdc++.h>
using namespace std;
void down(vector<int>& h, int i, int n) {
  int x = h[i];
  for (int c = 2 * i + 1; c < n; c = 2 * i + 1) {
    if (c + 1 < n && h[c + 1] > h[c]) c++;
    if (h[c] <= x) break;
    h[i] = h[c];
    i = c;
  }
  h[i] = x;
}
int main() {
  vector<int> h = {4, 10, 3, 5, 1, 8};
  int n = h.size();
  for (int i = n / 2; i--;) down(h, i, n);
  while (--n > 0) { swap(h[0], h[n]); down(h, 0, n); }
  for (int x : h) cout << x << ' ';
}
