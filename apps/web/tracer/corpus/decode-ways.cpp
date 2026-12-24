// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "22612";
  int n = s.size();
  vector<int> ways(n + 1);
  ways[0] = 1;
  ways[1] = s[0] != '0';
  for (int i = 2; i <= n; i++) {
    if (s[i - 1] != '0') ways[i] += ways[i - 1];
    int two = stoi(s.substr(i - 2, 2));
    if (two >= 10 && two <= 26) ways[i] += ways[i - 2];
  }
  cout << ways[n];
}
