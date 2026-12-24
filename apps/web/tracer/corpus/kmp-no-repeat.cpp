// expect: kmp
// allow: 
#include <bits/stdc++.h>
using namespace std;

vector<int> buildKMPTable(const string& P) {
    int m = P.length();
    vector<int> pi(m);
    for (int i = 1, j = 0; i < m; ++i) {
        while (j > 0 && P[i] != P[j])
            j = pi[j - 1];
        if (P[i] == P[j])
            j++;
        pi[i] = j;
    }
    return pi;
}

int main() {
    string text = "abxabxabc";
    string pattern = "abx";
    
    vector<int> pi = buildKMPTable(pattern);
    
    int n = text.length();
    int m = pattern.length();
    int i = 0, j = 0; // i is for text, j is for pattern
    
    while (i < n) {
        if (pattern[j] == text[i]) {
            j++;
        }
        
        if (j == m) {
            cout << "Match found at index: " << i - j << endl;
            i = i + j - 1;
        } else if (i < n && pattern[j] != text[i]) {
            if (j != 0)
                j = pi[j - 1];
            else
                i++;
        }
    }
    
    return 0;
}
