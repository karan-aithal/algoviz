// expect: bracket-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> page = {"<div>", "<p>", "</p>", "<ul>", "<li>", "</li>", "</ul>", "</div>"};
  vector<string> open;
  bool ok = true;
  for (auto& tag : page) {
    if (tag[1] != '/') open.push_back(tag.substr(1));
    else if (open.empty() || open.back() != tag.substr(2)) { ok = false; break; }
    else open.pop_back();
  }
  cout << (ok && open.empty() ? "valid" : "broken");
}
