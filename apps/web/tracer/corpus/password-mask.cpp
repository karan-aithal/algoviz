// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  string card = "4929123456781234", shown;
  for (size_t i = 0; i < card.size(); i++) {
    if (i && i % 4 == 0) shown += ' ';
    shown += i + 4 < card.size() ? '*' : card[i];
  }
  cout << shown;
}
