// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "horse", b = "ros";
  vector<int> prev(b.size() + 1), cur(b.size() + 1);
  for (int j = 0; j <= b.size(); j++) prev[j] = j;
  for (int i = 1; i <= a.size(); i++) {
    cur[0] = i;
    for (int j = 1; j <= b.size(); j++) {
      if (a[i - 1] == b[j - 1]) cur[j] = prev[j - 1];
      else cur[j] = 1 + min({prev[j], cur[j - 1], prev[j - 1]});
    }
    swap(prev, cur);
  }
  cout << prev[b.size()];
}
