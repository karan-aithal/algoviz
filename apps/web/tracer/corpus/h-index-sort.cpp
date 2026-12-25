// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> c = {3, 0, 6, 1, 5};
  sort(c.rbegin(), c.rend());
  int h = 0;
  while (h < c.size() && c[h] > h) h++;
  cout << h;
}
