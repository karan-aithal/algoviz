// expect: binary-search
// allow: 
#include <bits/stdc++.h>
using namespace std;


static int BS(int arr[], int target, int s, int e)
{

    if (s > e)
        return -1;

    int m = s + (e - s) / 2;         

    if (arr[m] == target)           
        return m;

    if (target < arr[m])                      
        return BS(arr, target, s, m - 1);

    return BS(arr, target, m + 1, e);         
}

int main()
{
    
    int arr[] = {1, 2, 3, 4, 27, 46, 73, 88};
    int target = 88; 

    int s = 0;

    int e = sizeof(arr) / sizeof(arr[0]);

    
    
    

    int pos = BS(arr, target, s, e-1);

    
    cout << pos <<endl;
}