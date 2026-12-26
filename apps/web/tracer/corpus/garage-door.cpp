// expect: 
#include <bits/stdc++.h>
using namespace std;
enum class Door { Closed, Opening, Open, Closing };
int main() {
  Door d = Door::Closed;
  int position = 0;
  for (char press : string("P..P.P...")) {
    if (press == 'P') d = d == Door::Closed || d == Door::Closing ? Door::Opening : Door::Closing;
    if (d == Door::Opening && ++position == 3) d = Door::Open;
    if (d == Door::Closing && --position <= 0) { position = 0; d = Door::Closed; }
    cout << position;
  }
}
