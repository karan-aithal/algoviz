// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<char, int> value = {{'I', 1}, {'V', 5}, {'X', 10}, {'L', 50}, {'C', 100}};
  string s = "XCIV";
  int total = 0;
  for (int i = 0; i < s.size(); i++) {
    int v = value[s[i]];
    total += i + 1 < s.size() && v < value[s[i + 1]] ? -v : v;
  }
  cout << total;
}
