// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> first = {"Ada", "Alan", "Grace"}, last = {"Lovelace", "Turing", "Hopper"};
  vector<string> badge;
  transform(first.begin(), first.end(), last.begin(), back_inserter(badge), [](const string& a, const string& b) { return a.substr(0, 1) + ". " + b; });
  size_t n = 0;
  for (auto& b : badge) cout << ++n << ' ' << b << '\n';
}
