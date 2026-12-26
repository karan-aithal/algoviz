// expect: frequency
#include <bits/stdc++.h>
using namespace std;
enum Colour { Red, Green, Blue };
int main() {
  Colour votes[] = {Red, Blue, Blue, Green, Blue, Red};
  unordered_map<int, int> n;
  for (Colour c : votes) n[c] += 1;
  auto top = max_element(n.begin(), n.end(), [](auto& a, auto& b) { return a.second < b.second; });
  cout << top->first << 'x' << top->second;
}
