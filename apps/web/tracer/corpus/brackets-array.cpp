// expect: bracket-stack
// allow: 
#include <bits/stdc++.h>
using namespace std;

int main() {
    // Small hard-coded input to check
    string s = "{[()]()}"; 
    
    // Array to act as a stack, max size 20 is enough for our small input
    int starr[20]; 
    int top = -1; 
    
    // Loop through each character in the string
    for (int i = 0; i < s.length(); i++) {
        char ch = s[i]; 
        
        // If it's an opening bracket, push onto stack
        if (ch == '{' || ch == '[' || ch == '(') {
            top++; 
            starr[top] = ch; 
        }
        // If it's a closing bracket
        else {
            // Check if stack is empty (unbalanced case)
            if (top < 0) {
                cout << "false" << endl;
                return 0;
            }
            
            char open = starr[top]; 
            top--; 
            
            // Match closing with opening
            if ((open == '{' && ch == '}') || 
                (open == '[' && ch == ']') || 
                (open == '(' && ch == ')')) {
                continue;
            }
            else {
                cout << "false" << endl;
                return 0;
            }
        }
    }
    
    // If we finished loop and stack is empty, it's balanced
    if (top == -1) {
        cout << "true" << endl;
    }
    else {
        cout << "false" << endl;
    }
    
    return 0;
}
