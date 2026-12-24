// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  priority_queue<pair<int, string>> tasks;
  tasks.push({2, "mail"});
  tasks.push({9, "fire"});
  tasks.push({5, "call"});
  while (!tasks.empty()) {
    cout << tasks.top().second << " ";
    tasks.pop();
  }
}
