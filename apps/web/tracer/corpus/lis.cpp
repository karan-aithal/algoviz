// expect: dp
// allow: 
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> arr = {10, 22, 9, 33, 21, 50, 41, 68};
    
    int n = arr.size();
    vector<int> dp(n, 1);
    vector<int> parent(n, -1);
    
    for (int i = 1; i < n; ++i) {
        for (int j = 0; j < i; ++j) {
            if (arr[i] > arr[j] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
                parent[i] = j;
            }
        }
    }
    
    int max_len = 0;
    int max_idx = 0;
    for (int i = 0; i < n; ++i) {
        if (dp[i] > max_len) {
            max_len = dp[i];
            max_idx = i;
        }
    }
    
    vector<int> lis;
    while (max_idx != -1) {
        lis.push_back(arr[max_idx]);
        max_idx = parent[max_idx];
    }
    reverse(lis.begin(), lis.end());
    
    cout << "Length: " << max_len << endl;
    cout << "LIS: ";
    for (int val : lis) {
        cout << val << " ";
    }
    cout << endl;
    
    return 0;
}
