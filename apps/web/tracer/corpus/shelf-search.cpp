// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  array<int, 9> shelf = {2, 5, 8, 13, 21, 34, 55, 89, 144};
  unsigned from = 0, till = shelf.size();
  int isbn = 34;
  while (from != till) {
    unsigned look = midpoint(from, till);
    if (shelf[look] <= isbn) from = look + 1;
    else till = look;
  }
  cout << (from && shelf[from - 1] == isbn ? int(from) - 1 : -1);
}
