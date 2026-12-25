// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string rounds = "ABBAABA";
  int a = 0, b = 0;
  for (char r : rounds) {
    if (r == 'A') a++;
    else b++;
    cout << a << ":" << b << "\n";
    if (a == 4 || b == 4) break;
  }
  cout << (a > b ? "A" : "B") << " wins";
}
