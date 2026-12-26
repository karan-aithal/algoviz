// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  int len = 7;
  vector<int> ways{1};
  while ((int)ways.size() <= len) {
    int i = ways.size(), n = 0;
    for (int b : {1, 3, 4}) if (i >= b) n += ways[i - b];
    ways.push_back(n);
  }
  cout << ways.back();
}
