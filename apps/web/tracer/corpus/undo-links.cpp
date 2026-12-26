// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Page { string url; Page* next = nullptr; };
Page* turn(Page* p, Page* done = nullptr) {
  if (!p) return done;
  return turn(exchange(p->next, done), p);
}
int main() {
  Page c{"c"}, b{"b", &c}, a{"a", &b};
  for (Page* p = turn(&a); p; p = p->next) cout << p->url;
}
