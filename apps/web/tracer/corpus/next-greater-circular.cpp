// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 2, 1, 5, 3};
  int n = a.size();
  vector<int> res(n, -1);
  vector<int> st;
  for (int i = 0; i < 2 * n; i++) {
    while (!st.empty() && a[st.back()] < a[i % n]) {
      res[st.back()] = a[i % n];
      st.pop_back();
    }
    if (i < n) st.push_back(i);
  }
  for (int x : res) cout << x << " ";
}
