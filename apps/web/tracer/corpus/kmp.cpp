// expect: kmp
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string text = "abxabcabcaby", word = "abcaby";
  vector<int> fail(word.size(), 0);
  for (int i = 1, k = 0; i < word.size(); i++) {
    while (k && word[i] != word[k]) k = fail[k - 1];
    if (word[i] == word[k]) k++;
    fail[i] = k;
  }
  for (int i = 0, k = 0; i < text.size(); i++) {
    while (k && text[i] != word[k]) k = fail[k - 1];
    if (text[i] == word[k]) k++;
    if (k == word.size()) { cout << i - k + 1; break; }
  }
}
