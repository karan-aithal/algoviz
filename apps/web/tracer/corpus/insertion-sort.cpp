// expect: sorting:Insertion sort
// allow: 
#include <bits/stdc++.h>
using namespace std;


class Solution {
public:
  
  

  void InsertSort(vector<int> nums) {

    int n = nums.size();

    for (int i = 1; i < n; i++) 
    {
      int key = nums[i]; 
      int j = i - 1;

        while (j > 0 && nums[j] > key  )
        {
          nums[j+1] = nums[j];
          j--;
        }
        
        nums[j+1] = key;
    }    

  }
};

int main() {
  vector<int> v={1,9,5,7,3,4};
  Solution().InsertSort(v);
}
