// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> rows = {"hello", "wide world", "ok"};
  size_t w = 0;
  for (auto& r : rows) w = max(w, r.size());
  cout << '+' << string(w + 2, '-') << "+\n";
  for (auto& r : rows) cout << "| " << r << string(w - r.size(), ' ') << " |\n";
  cout << '+' << string(w + 2, '-') << '+';
}
