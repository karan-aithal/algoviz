// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int young = 1, grown = 0;
  for (int month = 1; month <= 8; month++) {
    int born = grown;
    grown += young;
    young = born;
    cout << month << ": " << young + grown << "\n";
  }
}
