// expect: bfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> manager = {-1, 0, 0, 1, 1, 2, 5};
  vector<int> level = {0};
  int depth = 0;
  while (!level.empty()) {
    cout << "level " << depth++ << ":";
    vector<int> below;
    for (int boss : level) {
      cout << " " << boss;
      for (int e = 0; e < (int)manager.size(); e++) if (manager[e] == boss) below.push_back(e);
    }
    cout << "\n";
    level.swap(below);
  }
}
