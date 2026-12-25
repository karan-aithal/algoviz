// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string text;
  stack<string> undo;
  for (string op : {"a", "b", "<", "c", "<", "<", "d"}) {
    if (op == "<") { text = undo.top(); undo.pop(); }
    else { undo.push(text); text += op; }
  }
  cout << text;
}
