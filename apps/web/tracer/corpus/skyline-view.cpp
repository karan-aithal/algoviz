// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> tall = {10, 6, 8, 5, 11, 9};
  vector<int> sees(tall.size()), line;
  for (int i = tall.size() - 1; i >= 0; --i) {
    while (line.size() && line.back() < tall[i]) { line.pop_back(); ++sees[i]; }
    if (line.size()) ++sees[i];
    line.push_back(tall[i]);
  }
  for (int s : sees) cout << s << " ";
}
