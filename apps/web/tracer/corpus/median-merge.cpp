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
    double findMedianSortedArrays(vector<int> &nums1, vector<int> &nums2)
    {

        vector<int> temp;
        int n = nums1.size();
        int m = nums2.size();

        int i = 0, j = 0;

        while (i < n && j < m)
        {
            if (nums1[i] <= nums2[j])
                temp.push_back(nums1[i++]);
            else
                temp.push_back(nums2[j++]);
        }
        while (i < n)
            temp.push_back(nums1[i++]);
        while (j < m)
            temp.push_back(nums2[j++]);

        int len = temp.size();

        if (len % 2 == 0)
            return (temp[len / 2 - 1] + temp[len / 2]) / 2.0;
        else
            return temp[len / 2];
    } 
};

vector<int> inputVector()
{
    string line;
    getline(cin, line);

    stringstream ss(line);
    vector<int> nums;
    int x;

    while (ss >> x)
    {
        nums.push_back(x);
    }

    return nums;
}

int main() {
  vector<int> a={1,3,8},b={2,7,9};
  cout<<Solution().findMedianSortedArrays(a,b);
}
