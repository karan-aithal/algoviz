// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> t = {73, 74, 75, 71, 69, 72, 76, 73};
  vector<int> wait(t.size(), 0);
  stack<int> st;
  for (int i = t.size() - 1; i >= 0; i--) {
    while (!st.empty() && t[st.top()] <= t[i]) {
      st.pop();
    }
    if (!st.empty()) wait[i] = st.top() - i;
    st.push(i);
  }
  for (int w : wait) cout << w << " ";
}
