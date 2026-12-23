// expect: sliding-window
// allow: 
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> arr = {1, 2, 3, 4, 5};
    int n = arr.size();
    int sum = arr[0] + arr[1] + arr[2];
    int max_sum = sum;
    for (int i = 3; i < n; i++) {
        sum = sum - arr[i - 3] + arr[i];
        max_sum = max(max_sum, sum);
    }
    cout << max_sum;
    return 0;
}
