// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int rope = 0, red[] = {3, 4, 2, 5}, blue[] = {4, 1, 3, 2};
  for (int i = 0; i < 4; i++) {
    rope += red[i] - blue[i];
    if (rope >= 5) { cout << "red"; return 0; }
    if (rope <= -5) { cout << "blue"; return 0; }
  }
  cout << "draw " << rope;
}
