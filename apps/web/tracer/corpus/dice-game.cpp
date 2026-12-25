// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  srand(3);
  int you = 0, me = 0;
  while (you < 20 && me < 20) {
    you += rand() % 6 + 1;
    me += rand() % 6 + 1;
  }
  cout << (you >= 20 ? "you" : "me");
}
