// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> n = {"tom", "amy", "sue", "bob", "kit"};
  for (size_t end = n.size(); end > 1;) {
    size_t last = 0;
    for (size_t i = 1; i < end; i++)
      if (n[i] < n[i - 1]) { n[i].swap(n[i - 1]); last = i; }
    end = last;
  }
  for (auto& s : n) cout << s << ' ';
}
