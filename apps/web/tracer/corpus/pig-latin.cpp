// expect: 
#include <bits/stdc++.h>
using namespace std;
string pig(const string& w) {
  size_t v = w.find_first_of("aeiou");
  return v == string::npos ? w : w.substr(v) + w.substr(0, v) + "ay";
}
int main() {
  string words[] = {"string", "apple", "code"};
  for (auto& w : words) cout << pig(w) << " ";
}
