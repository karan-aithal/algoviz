// expect: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "anagram", t = "nagaram";
  unordered_map<char, int> count;
  for (char ch : s) count[ch]++;
  for (char ch : t) count[ch]--;
  bool ok = true;
  for (auto& kv : count) if (kv.second != 0) ok = false;
  cout << ok;
}
