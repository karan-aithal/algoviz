// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
map<char, string> keys = {{'2', "abc"}, {'3', "def"}};
void spell(const string& digits, size_t at, string word) {
  if (at == digits.size()) { cout << word << ' '; return; }
  for (char c : keys[digits[at]]) spell(digits, at + 1, word + c);
}
int main() { spell("23", 0, ""); }
