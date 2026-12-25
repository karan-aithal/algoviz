// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
vector<string> found;
void split(const string& s, int at, int parts, string made) {
  if (parts == 4) {
    if (at == (int)s.size()) found.push_back(made);
    return;
  }
  for (int len = 1; len <= 3 && at + len <= (int)s.size(); len++) {
    string piece = s.substr(at, len);
    if ((piece[0] == '0' && len > 1) || stoi(piece) > 255) break;
    split(s, at + len, parts + 1, made + (parts ? "." : "") + piece);
  }
}
int main() {
  split("25511135", 0, 0, "");
  for (auto& f : found) cout << f << '\n';
}
