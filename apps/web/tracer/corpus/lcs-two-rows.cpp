// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "stone", b = "longest";
  vector<int> prev(b.size() + 1), cur(b.size() + 1);
  for (char x : a) {
    for (int j = 1; j <= b.size(); j++)
      cur[j] = x == b[j - 1] ? prev[j - 1] + 1 : max(prev[j], cur[j - 1]);
    swap(prev, cur);
  }
  cout << prev.back();
}
