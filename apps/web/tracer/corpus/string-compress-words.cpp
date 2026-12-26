// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "the quick  brown fox";
  string out;
  bool up = true;
  for (char c : s) {
    if (c == ' ') { up = true; continue; }
    out += up ? toupper(c) : c;
    up = false;
  }
  cout << out << " " << out.size();
}
