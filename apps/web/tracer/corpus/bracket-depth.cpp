// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "(1+(2*3)+((8)/4))+1";
  int depth = 0, deepest = 0;
  for (char c : s) {
    if (c == '(') deepest = max(deepest, ++depth);
    if (c == ')') --depth;
  }
  cout << deepest;
}
