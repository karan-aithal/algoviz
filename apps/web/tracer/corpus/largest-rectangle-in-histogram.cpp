// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> heights = {2, 1, 5, 6, 2, 3};
  stack<int> st;
  int best = 0, n = heights.size();
  for (int i = 0; i <= n; i++) {
    int h = i == n ? 0 : heights[i];
    while (!st.empty() && heights[st.top()] >= h) {
      int top = st.top(); st.pop();
      int width = st.empty() ? i : i - st.top() - 1;
      best = max(best, heights[top] * width);
    }
    st.push(i);
  }
  cout << best;
}
