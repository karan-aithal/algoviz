// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "RPSRRP", b = "PPRSRS";
  int won = 0, lost = 0, drawn = 0;
  for (size_t i = 0; i < a.size(); i++) {
    if (a[i] == b[i]) drawn++;
    else if ((a[i] == 'R' && b[i] == 'S') || (a[i] == 'P' && b[i] == 'R') || (a[i] == 'S' && b[i] == 'P')) won++;
    else lost++;
  }
  cout << won << lost << drawn;
}
