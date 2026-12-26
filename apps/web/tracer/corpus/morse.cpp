// expect: 
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<char, string> code = {{'e', "."}, {'l', ".-.."}, {'o', "---"}, {'h', "...."}};
  string out;
  for (char c : string("hello")) out += code[c] + " ";
  cout << out;
}
