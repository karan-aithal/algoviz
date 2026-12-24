// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  int price[] = {100, 80, 60, 70, 60, 75, 85};
  stack<pair<int, int>> st;
  for (int p : price) {
    int span = 1;
    while (!st.empty() && st.top().first <= p) {
      span += st.top().second;
      st.pop();
    }
    st.push({p, span});
    cout << span << " ";
  }
}
