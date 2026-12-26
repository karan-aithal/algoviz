// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = to_string(1234321);
  auto a = s.begin();
  auto b = s.end() - 1;
  bool same = true;
  while (a < b && same) same = *a++ == *b--;
  cout << boolalpha << same;
}
