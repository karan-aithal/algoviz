// expect: xor
#include <bits/stdc++.h>
using namespace std;
int main() {
  int tags[] = {4, 9, 4, 7, 9};
  int left = 0;
  for (int t : tags) left ^= t;
  cout << left;
}
