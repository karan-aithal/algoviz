// expect: monotonic-stack
// allow: 
#include <bits/stdc++.h>
using namespace std;

int main() {
    // small hard coded input: heights of bars
    int n = 5;
    int h[] = {2, 1, 4, 5, 1}; 
    
    // stack to store indices
    int st[100]; 
    int top = -1;
    
    // helper var for max area found so far
    long long bigArea = 0;
    
    // loop through each bar with index i from 0 to n-1
    for (int i = 0; i < n; i++) {
        // while stack is not empty and current height is less than height at top
        while (top != -1 && h[i] <= h[st[top]]) {
            int height = h[st[top]];
            top--; // pop from stack
            
            // calc width: if stack empty, width is i, else st[top] + 1 to i
            int w;
            if (top == -1) w = i;
            else w = i - st[top] - 1;
            
            long long currentArea = (long long)height * w;
            if (currentArea > bigArea) bigArea = currentArea;
        }
        // push current index onto stack
        top++;
        st[top] = i;
    }
    
    // after loop, process remaining bars in stack
    while (top != -1) {
        int height = h[st[top]];
        top--;
        
        int w;
        if (top == -1) w = n;
        else w = n - st[top] - 1;
        
        long long currentArea = (long long)height * w;
        if (currentArea > bigArea) bigArea = currentArea;
    }
    
    // print the result
    cout << bigArea << endl;
    
    return 0;
}
