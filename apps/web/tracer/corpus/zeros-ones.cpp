// expect: two-pointers
// allow: 
#include <bits/stdc++.h>
using namespace std;



typedef long long ll;
#define fast_cin()                    \
    ios_base::sync_with_stdio(false); \
    cin.tie(NULL);                    \
    cout.tie(NULL)
#define all(x) (x).begin(), (x).end()
#define sz(x) ((ll)(x).size())









class Solution
{
public:
    void functionName(vector<int> &nums)
    {

        int l = 0;
        int r = nums.size() - 1;

        while (l < r)
        {
            if (l < r && nums[l] == 0)
                l++;
            else if (l < r && nums[r] == 1)
                r--;
            else
            {
                swap(nums[l], nums[r]);
                l++;
                r--;
            }
        }
    }
};

int main() {
  vector<int> v={0,1,1,0,1,0,0,1};
  Solution().functionName(v);
}
