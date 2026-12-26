// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string isbn = "030640615";
  int sum = 0;
  for (int i = 0; i < 9; i++) sum += (10 - i) * (isbn[i] - '0');
  int check = (11 - sum % 11) % 11;
  cout << (check == 10 ? "X" : to_string(check));
}
