// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
void perm(vector<int>& a, vector<bool>& used, string s) {
  if (s.size() == a.size()) { cout << s << " "; return; }
  for (int i = 0; i < a.size(); i++) {
    if (used[i]) continue;
    used[i] = true;
    perm(a, used, s + to_string(a[i]));
    used[i] = false;
  }
}
int main() {
  vector<int> a = {1, 2, 3};
  vector<bool> used(3);
  perm(a, used, "");
}
