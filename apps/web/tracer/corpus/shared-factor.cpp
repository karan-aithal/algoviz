// expect: gcd
#include <bits/stdc++.h>
using namespace std;
int common(int a, int b) { return b ? common(b, a % b) : a; }
int main() { cout << common(252, 198) << ' ' << 252 / common(252, 198); }
