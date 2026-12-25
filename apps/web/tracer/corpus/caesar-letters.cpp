// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "attack at dawn";
  for (char& c : s) if (isalpha(c)) c = 'a' + (c - 'a' + 3) % 26;
  cout << s;
}
