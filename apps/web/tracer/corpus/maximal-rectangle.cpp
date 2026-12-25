// expect: monotonic-stack
// allow: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> m = {"10100", "10111", "11111", "10010"};
  vector<int> h(6, 0);
  int best = 0;
  for (auto& row : m) {
    for (int c = 0; c < 5; c++) h[c] = row[c] == '1' ? h[c] + 1 : 0;
    stack<int> st;
    for (int c = 0; c <= 5; c++) {
      while (!st.empty() && h[st.top()] > h[c]) {
        int height = h[st.top()];
        st.pop();
        int width = st.empty() ? c : c - st.top() - 1;
        best = max(best, height * width);
      }
      st.push(c);
    }
  }
  cout << best;
}
