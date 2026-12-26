// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
struct Song { string t; shared_ptr<Song> next; };
int main() {
  shared_ptr<Song> head;
  for (string t : {"e", "d", "c", "b", "a"}) head = make_shared<Song>(Song{t, head});
  auto one = head, two = head;
  while (two && two->next) {
    one = one->next;
    two = two->next->next;
  }
  cout << one->t;
}
