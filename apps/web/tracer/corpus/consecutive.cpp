// expect: hash-lookup
// allow: 
#include <bits/stdc++.h>
using namespace std;


int longestConsecutiveSequence(vector<int> &nums)
{
    
    unordered_map<int, bool> numMap;

    for (int num : nums)
    {
        numMap[num] = true;
    }
    int maxLen = 0;

    
    

    for (int n : nums)
    {
        
        if (numMap.count(n - 1)) 
        {
            numMap[n] = false; 
        }
        else { int res = 1;
            
            while (numMap.count(n + res))
            {
                res++;
            }

            maxLen = max(maxLen, res);
        }
    } return maxLen;

    
    

    
    

    
    
    

    

    


    
    
    
    
    
    
}

int main() {
  vector<int> v={100,4,200,1,3,2};
  cout<<longestConsecutiveSequence(v);
}
