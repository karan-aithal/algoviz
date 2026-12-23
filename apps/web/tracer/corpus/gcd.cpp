// expect: gcd
// allow: 
#include <bits/stdc++.h>
using namespace std;

long long gcd(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int main() {
    long long a = 48, b = 18;
    cout << gcd(a, b) << endl;
    return 0;
}
