// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "A man, a plan, a canal: Panama";
  int left = 0, right = s.size() - 1;
  bool ok = true;
  while (left < right) {
    if (!isalnum(s[left])) left++;
    else if (!isalnum(s[right])) right--;
    else if (tolower(s[left++]) != tolower(s[right--])) { ok = false; break; }
  }
  cout << ok;
}
