// expect: 
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string line = "The quick brown fox";
  int vowels = 0, others = 0, blanks = 0;
  for (char ch : line) {
    if (ch == ' ') blanks++;
    else if (string("aeiou").find(tolower(ch)) != string::npos) vowels++;
    else others++;
  }
  cout << vowels << " " << others << " " << blanks;
}
