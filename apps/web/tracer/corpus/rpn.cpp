// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> t = {"2", "1", "+", "3", "*"};
  stack<int> s;
  for (string& x : t) {
    if (x == "+" || x == "*") {
      int b = s.top();
      s.pop();
      int a = s.top();
      s.pop();
      s.push(x == "+" ? a + b : a * b);
    } else {
      s.push(stoi(x));
    }
  }
  cout << s.top();
}
