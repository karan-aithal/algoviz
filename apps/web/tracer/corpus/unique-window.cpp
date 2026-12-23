// expect: sliding-window
// allow: hash-lookup, frequency
#include <bits/stdc++.h>
using namespace std;

int longestSubstringWithoutRepeating(const string& s) {
    if (s.empty()) return 0;
    
    int n = s.length();
    int maxLen = 0;
    int start = 0;
    
    // Map to store the last index of each character
    unordered_map<char, int> lastSeen;
    
    for (int end = 0; end < n; ++end) {
        char currentChar = s[end];
        
        // If character has been seen and is within the current window
        if (lastSeen.count(currentChar) && lastSeen[currentChar] >= start) {
            // Move start to one position after the last occurrence
            start = lastSeen[currentChar] + 1;
        }
        
        // Update the last seen position of the current character
        lastSeen[currentChar] = end;
        
        // Calculate current window length and update maxLen
        int currentLen = end - start + 1;
        if (currentLen > maxLen) {
            maxLen = currentLen;
        }
    }
    
    return maxLen;
}

int main() {
    string input = "abcabcbb";
    cout << longestSubstringWithoutRepeating(input) << endl;
    return 0;
}
