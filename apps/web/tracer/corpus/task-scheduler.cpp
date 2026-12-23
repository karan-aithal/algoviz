// expect: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<char> tasks = {'A','A','A','B','B','B'};
  int n = 2;
  unordered_map<char, int> count;
  for (char t : tasks) count[t]++;
  priority_queue<int> heap;
  for (auto& kv : count) heap.push(kv.second);
  queue<pair<int,int>> wait;
  int time = 0;
  while (!heap.empty() || !wait.empty()) {
    time++;
    if (!heap.empty()) {
      int left = heap.top() - 1; heap.pop();
      if (left) wait.push({left, time + n});
    }
    if (!wait.empty() && wait.front().second == time) { heap.push(wait.front().first); wait.pop(); }
  }
  cout << time;
}
