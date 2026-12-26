// expect: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "banana bandana";
  map<string, int> pairs;
  for (size_t i = 1; i < s.size(); i++) pairs[s.substr(i - 1, 2)]++;
  for (auto& [p, n] : pairs) if (n > 1) cout << p << n << ' ';
}
