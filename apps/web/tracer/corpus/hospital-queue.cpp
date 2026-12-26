// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  priority_queue<pair<int, string>> q;
  q.push({2, "Ann"}); q.push({5, "Bob"}); q.push({1, "Cid"}); q.push({4, "Dee"});
  int minute = 0;
  while (!q.empty()) {
    auto [grade, who] = q.top();
    q.pop();
    minute += grade * 3;
    cout << minute << " " << who << "\n";
  }
}
