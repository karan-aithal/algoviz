// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  stack<int> s;
  for (string t : {"4", "13", "5", "/", "+"}) {
    if (isdigit(t[0])) { s.push(stoi(t)); continue; }
    int b = s.top(); s.pop();
    int a = s.top(); s.pop();
    s.push(t == "+" ? a + b : t == "/" ? a / b : 0);
  }
  cout << s.top();
}
