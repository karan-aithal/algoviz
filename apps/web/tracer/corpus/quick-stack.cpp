// expect: sorting:Quick sort
#include <bits/stdc++.h>
using namespace std;
int part(vector<int>& a, int l, int r) {
  int p = a[r], i = l;
  for (int j = l; j < r; j++) {
    if (a[j] < p) {
      swap(a[i], a[j]);
      i++;
    }
  }
  swap(a[i], a[r]);
  return i;
}
int main() {
  vector<int> a = {10, 80, 30, 90, 40, 50, 70};
  stack<pair<int,int>> st;
  st.push({0, (int)a.size() - 1});
  while (!st.empty()) {
    auto [l, r] = st.top();
    st.pop();
    if (l >= r) continue;
    int p = part(a, l, r);
    st.push({l, p - 1});
    st.push({p + 1, r});
  }
  for (int x : a) cout << x << " ";
}
