// expect: two-pointers
// allow: 
#include <bits/stdc++.h>
using namespace std;








void MoveZerosEnd(vector<int> nums)
{
    int j = 0;
    
    
    for (int i = 0; i < nums.size(); i++)
    {
        if (nums[i] == 0)
        {
            j = i;
            break;
        }
        
    }

    
    
    for (int i = j + 1; i < nums.size(); i++)
    {
        if (nums[i] != 0)
        {
            swap(nums[i], nums[j]);
            j++;
        }
    }
}

int main() {
  vector<int> v={0,1,0,3,12};
  MoveZerosEnd(v);
}
