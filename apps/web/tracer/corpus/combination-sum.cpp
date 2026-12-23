// expect: backtracking
// allow: 
#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<vector<int>> result;
    vector<int> path;

    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        result.clear();
        path.clear();
        sort(candidates.begin(), candidates.end()); // Optional: helps with pruning
        backtrack(candidates, target);
        return result;
    }

    void backtrack(const vector<int>& candidates, int target) {
        if (target == 0) {
            result.push_back(path);
            return;
        }
        if (target < 0 || candidates.empty()) return;

        for (size_t i = 0; i < candidates.size(); ++i) {
            // Pruning: if current candidate exceeds remaining target, break (since sorted)
            if (candidates[i] > target) break; 

            path.push_back(candidates[i]);
            // Use reference to avoid copying vector during recursion
            backtrack(candidates, target - candidates[i]);
            path.pop_back();
        }
    }
};

int main() {
    Solution s;
    vector<int> candidates = {2, 3, 6, 7};
    int target = 7;
    auto result = s.combinationSum(candidates, target);
    for (const auto& combo : result) {
        cout << combo[0] << " " << combo[1] << " " << combo[2] << endl;
    }
    return 0;
}
