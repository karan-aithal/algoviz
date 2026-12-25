// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  stringstream in("the quick brown fox jumps over the lazy dog");
  string word, line;
  while (in >> word) {
    if (line.size() + word.size() + 1 > 14) {
      cout << line << "\n";
      line = "";
    }
    if (!line.empty()) line += " ";
    line += word;
  }
  cout << line;
}
