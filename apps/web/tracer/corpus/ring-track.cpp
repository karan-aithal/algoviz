// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<char, char> goes = {{'a', 'b'}, {'b', 'c'}, {'c', 'd'}, {'d', 'e'}, {'e', 'c'}};
  char walker = 'a', runner = 'a';
  do {
    walker = goes[walker];
    runner = goes[goes[runner]];
  } while (walker != runner);
  cout << walker;
}
