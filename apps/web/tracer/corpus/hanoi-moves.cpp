// expect: hanoi
#include <bits/stdc++.h>
using namespace std;
int moves = 0;
void move(int disks, int from, int to, int spare) {
  if (disks == 1) {
    moves++;
    return;
  }
  move(disks - 1, from, spare, to);
  moves++;
  move(disks - 1, spare, to, from);
}
int main() {
  move(4, 1, 3, 2);
  cout << moves;
}
