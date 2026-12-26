// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  queue<string> line;
  int free = 2;
  for (string who : {"a", "b", "c", "d"}) {
    if (free > 0) { free--; cout << who << " sits\n"; }
    else line.push(who);
  }
  while (!line.empty() && free < 1) { free++; cout << line.front() << " sits later\n"; line.pop(); free--; if (line.size() == 0) break; }
}
