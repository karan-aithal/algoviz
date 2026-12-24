// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<char, int> val = {{'I', 1}, {'V', 5}, {'X', 10}, {'L', 50}, {'C', 100}, {'M', 1000}};
  string s = "MCXLIV";
  int total = 0;
  for (int i = 0; i < s.size(); i++) {
    if (i + 1 < s.size() && val[s[i]] < val[s[i + 1]]) total -= val[s[i]];
    else total += val[s[i]];
  }
  cout << total;
}
