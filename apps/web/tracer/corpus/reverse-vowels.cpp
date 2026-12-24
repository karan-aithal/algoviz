// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "algorithms";
  string v = "aeiou";
  int i = 0, j = s.size() - 1;
  while (i < j) {
    if (v.find(s[i]) == string::npos) i++;
    else if (v.find(s[j]) == string::npos) j--;
    else swap(s[i++], s[j--]);
  }
  cout << s;
}
