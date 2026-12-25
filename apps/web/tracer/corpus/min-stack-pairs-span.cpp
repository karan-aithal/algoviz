// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
class StockSpanner {
  stack<pair<int, int>> st;
public:
  int next(int price) {
    int span = 1;
    while (!st.empty() && st.top().first <= price) {
      span += st.top().second;
      st.pop();
    }
    st.push({price, span});
    return span;
  }
};
int main() {
  StockSpanner s;
  for (int p : {100, 80, 60, 70, 60, 75, 85}) cout << s.next(p) << " ";
}
