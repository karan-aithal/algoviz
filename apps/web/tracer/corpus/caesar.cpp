// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "hello";
  for (int i = 0; i < s.size(); i++) {
    s[i] = 'a' + (s[i] - 'a' + 3) % 26;
  }
  cout << s;
}
