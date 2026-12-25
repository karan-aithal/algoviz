// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string p = "Tr0ub4dor&3";
  int upper = 0, digits = 0, other = 0;
  for (char c : p) {
    if (isupper(c)) upper++;
    else if (isdigit(c)) digits++;
    else if (!isalpha(c)) other++;
  }
  bool strong = p.size() >= 8 && upper && digits && other;
  cout << (strong ? "strong" : "weak");
}
