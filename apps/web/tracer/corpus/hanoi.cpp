// expect: hanoi
#include <bits/stdc++.h>
using namespace std;
void hanoi(int n, char a, char b, char c) {
  if (n == 0) return;
  hanoi(n - 1, a, c, b);
  cout << n << a << c << " ";
  hanoi(n - 1, b, a, c);
}
int main() {
  hanoi(3, 'A', 'B', 'C');
}
