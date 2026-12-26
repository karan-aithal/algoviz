// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  queue<pair<string, int>> jobs;
  jobs.push({"a.pdf", 3}); jobs.push({"b.doc", 7}); jobs.push({"c.txt", 2});
  int t = 0;
  while (!jobs.empty()) {
    auto [name, pages] = jobs.front();
    jobs.pop();
    int now = min(pages, 4);
    t += now;
    if (pages > now) jobs.push({name, pages - now});
    else cout << name << "@" << t << " ";
  }
}
