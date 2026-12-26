// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "226112";
  int two = 1, one = 1;
  for (size_t i = 1; i < s.size(); i++) {
    int now = 0;
    if (s[i] != '0') now += one;
    int pair = (s[i - 1] - '0') * 10 + s[i] - '0';
    if (pair >= 10 && pair <= 26) now += two;
    two = one;
    one = now;
  }
  cout << one;
}
