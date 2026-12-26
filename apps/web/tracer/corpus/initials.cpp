// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> names = {"ada lovelace", "alan turing", "grace hopper"};
  for (auto& full : names) {
    stringstream ss(full);
    string part, mark;
    while (ss >> part) mark += toupper(part[0]);
    cout << mark << " ";
  }
}
