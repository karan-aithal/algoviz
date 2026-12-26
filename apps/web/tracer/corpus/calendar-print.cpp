// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int first = 3, days = 30;
  for (int i = 0; i < first; i++) cout << "   ";
  for (int d = 1; d <= days; d++) { cout << setw(3) << d; if ((d + first) % 7 == 0) cout << "\n"; }
}
