// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "rabbbit", t = "rabbit";
  vector<unsigned> ways(t.size() + 1, 0);
  ways[0] = 1;
  for (char c : s)
    for (int j = t.size(); j >= 1; j--)
      if (t[j - 1] == c) ways[j] += ways[j - 1];
  cout << ways.back();
}
