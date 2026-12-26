// expect: frequency
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  istringstream in("to be or not to be that is to say");
  map<string, int> seen;
  for (string w; in >> w;) seen[w]++;
  auto top = max_element(seen.begin(), seen.end(), [](auto& a, auto& b) { return a.second < b.second; });
  cout << top->first << " " << top->second;
}
