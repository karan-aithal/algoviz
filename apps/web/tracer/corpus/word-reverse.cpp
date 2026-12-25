// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  stringstream in("the sky is blue");
  string w, out;
  while (in >> w) out = w + (out.empty() ? "" : " ") + out;
  cout << out;
}
