// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> tall = {5, 3, 4, 1, 2, 6};
  vector<int> blocked(tall.size(), -1), waiting;
  for (int i = tall.size() - 1; i >= 0; i--) {
    while (waiting.size() && tall[waiting.back()] <= tall[i]) waiting.pop_back();
    if (waiting.size()) blocked[i] = waiting.back();
    waiting.push_back(i);
  }
  for (int b : blocked) cout << b << ' ';
}
