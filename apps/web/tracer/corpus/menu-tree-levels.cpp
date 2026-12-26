// expect: bfs
#include <bits/stdc++.h>
using namespace std;
struct Menu { string label; vector<Menu*> sub; };
int main() {
  Menu open{"open", {}}, save{"save", {}}, png{"png", {}}, exp{"export", {&png}}, file{"file", {&open, &save, &exp}}, edit{"edit", {}}, bar{"bar", {&file, &edit}};
  deque<const Menu*> line{&bar};
  while (!line.empty()) {
    const Menu* m = line.front();
    line.pop_front();
    cout << m->label << " ";
    for (const Menu* s : m->sub) line.push_back(s);
  }
}
