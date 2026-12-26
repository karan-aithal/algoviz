// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Song { string title; Song* after = nullptr; };
int main() {
  Song d{"D"}, c{"C", &d}, b{"B", &c}, a{"A", &b};
  Song *done = nullptr, *todo = &a;
  while (todo) {
    Song* rest = todo->after;
    todo->after = done;
    done = exchange(todo, rest);
  }
  for (Song* s = done; s; s = s->after) cout << s->title;
}
