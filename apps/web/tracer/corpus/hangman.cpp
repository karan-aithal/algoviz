// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string word = "queue", shown(5, '_'), guesses = "aeuq";
  int wrong = 0;
  for (char g : guesses) {
    bool hit = false;
    for (int i = 0; i < 5; i++) if (word[i] == g) { shown[i] = g; hit = true; }
    if (!hit) wrong++;
    cout << shown << "\n";
  }
  cout << wrong;
}
