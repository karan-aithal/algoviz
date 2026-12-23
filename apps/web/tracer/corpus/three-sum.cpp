// expect: two-pointers
// allow: 
#include <bits/stdc++.h>
using namespace std;










        
        























vector<vector<int>> ThreeSum(vector<int> &nums)
{

    int n = nums.size();
    vector<vector<int>> res;

    int l = 0;
    int r = n - 1;
    sort(nums.begin(), nums.end());

    
    for (int i = 0; i < n; i++)
    {
        
        if (i > 0 && nums[i] == nums[i - 1])
            continue;

        while (l < r)
        {
            if (nums[l] + nums[r] == -nums[i]) 
            {
                res.push_back({nums[i], nums[l], nums[r]});

                
                
                while (l < r && nums[l] == nums[l + 1])
                    l++; 

                
                while (l < r && nums[r] == nums[r - 1])
                    r--; 

                
                l++;
                r--;
            }

            
            else if (nums[l] + nums[r] < -nums[i])
            {
                l++;
            }
            
            else if (nums[l] + nums[r] > -nums[i])
            {
                r--;
            }
        }
        
        l = i + 1;
        r = n - 1;
    }
    return res;
}

int main() {
  vector<int> v={-1,0,1,2,-1,-4};
  cout<<ThreeSum(v).size();
}
