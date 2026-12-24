// expect: voting
// allow: 
#include <bits/stdc++.h>
using namespace std;
int majority(vector<int>& v) {
    int cnt = 0, cand = 0;
    for (auto x : v) if (!cnt) { cand = x; cnt = 1; } else if (cand == x) cnt++; else cnt--;
    return cand;
}
int main() { vector<int> a = {3,3,4,2,4}; cout << majority(a) << endl; return 0; }
