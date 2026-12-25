// expect: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  stringstream text("one two one three two one");
  map<string, int> times;
  string w;
  while (text >> w) times[w]++;
  for (auto& [k, v] : times) cout << k << "=" << v << " ";
}
