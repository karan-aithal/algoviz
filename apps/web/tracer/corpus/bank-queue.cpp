// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  queue<int> line;
  int clock = 0, waited = 0;
  for (int t : {4, 2, 6}) line.push(t);
  while (!line.empty()) {
    waited += clock;
    clock += line.front();
    line.pop();
  }
  cout << waited;
}
