// expect: monotonic-stack
// allow: 
#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temps) {
        int n = temps.size();
        vector<int> result(n, 0);
        stack<pair<int, int>> s; // stores {index, temperature}
        
        for (int i = n - 1; i >= 0; --i) {
            while (!s.empty() && s.top().second <= temps[i]) {
                s.pop();
            }
            
            if (!s.empty()) {
                result[i] = s.top().first - i;
            }
            
            s.push({i, temps[i]});
        }
        
        return result;
    }
};

int main() {
    Solution sol;
    vector<int> input = {73, 74, 75, 71, 69, 72, 76, 70};
    vector<int> output = sol.dailyTemperatures(input);
    
    for (int i = 0; i < output.size(); ++i) {
        cout << output[i];
        if (i < output.size() - 1) cout << " ";
    }
    cout << endl;
    
    return 0;
}
