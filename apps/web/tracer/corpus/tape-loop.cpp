// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  list<char> tape = {'x', 'y', 'z'};
  auto head = tape.begin();
  string out;
  for (int i = 0; i < 7; i++) {
    out += *head;
    if (++head == tape.end()) head = tape.begin();
  }
  cout << out;
}
