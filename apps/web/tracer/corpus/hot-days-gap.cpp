// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> temp = {30, 28, 31, 25, 26, 33};
  vector<int> wait(temp.size(), 0);
  stack<pair<int, int>> cold;
  for (int d = 0; d < (int)temp.size(); d++) {
    while (!cold.empty() && cold.top().first < temp[d]) {
      wait[cold.top().second] = d - cold.top().second;
      cold.pop();
    }
    cold.emplace(temp[d], d);
  }
  for (int w : wait) cout << w << " ";
}
