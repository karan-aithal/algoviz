// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int amount = 380;
  int notes[] = {100, 50, 20, 10};
  for (int n : notes) {
    int used = amount / n;
    amount %= n;
    if (used) cout << used << "x" << n << " ";
  }
}
