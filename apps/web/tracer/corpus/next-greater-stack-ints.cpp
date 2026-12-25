// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {4, 5, 2, 25, 7, 8};
  int n = 6;
  stack<int> st;
  vector<int> res(n, -1);
  for (int i = n - 1; i >= 0; i--) {
    while (st.size() && st.top() <= a[i]) st.pop();
    if (st.size()) res[i] = st.top();
    st.push(a[i]);
  }
  for (int r : res) cout << r << " ";
}
