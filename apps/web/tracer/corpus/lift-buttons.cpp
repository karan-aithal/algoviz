// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  int floors = 10, from = 3, want = 7, up = 3, down = 2;
  vector<int> presses(floors + 1, -1);
  list<int> todo{from};
  presses[from] = 0;
  while (!todo.empty() && presses[want] == -1) {
    int f = todo.front();
    todo.pop_front();
    for (int g : {f + up, f - down})
      if (g >= 1 && g <= floors && presses[g] == -1) {
        presses[g] = presses[f] + 1;
        todo.push_back(g);
      }
  }
  cout << presses[want];
}
