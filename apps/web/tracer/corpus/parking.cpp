// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> spot(4);
  for (string op : {"+AB", "+CD", "-AB", "+EF", "+GH"}) {
    string plate = op.substr(1);
    for (auto& s : spot) {
      if (op[0] == '+' && s.empty()) { s = plate; break; }
      if (op[0] == '-' && s == plate) { s.clear(); break; }
    }
  }
  for (auto& s : spot) cout << (s.empty() ? "--" : s) << ' ';
}
