// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string points = "ABBAAABB";
  int a = 0, b = 0;
  vector<string> board;
  for (char p : points) {
    (p == 'A' ? a : b)++;
    board.push_back(to_string(a) + "-" + to_string(b));
  }
  for (auto& s : board) cout << s << " ";
}
