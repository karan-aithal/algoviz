// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string path = "/home/user/../docs/./x";
  stringstream ss(path);
  string part;
  vector<string> st;
  while (getline(ss, part, '/')) {
    if (part.empty() || part == ".") continue;
    if (part == "..") {
      if (!st.empty()) st.pop_back();
    } else {
      st.push_back(part);
    }
  }
  for (auto& s : st) cout << "/" << s;
}
