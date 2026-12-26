// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
struct Car { int no; Car* behind; };
int main() {
  Car e{5, nullptr}, d{4, &e}, c{3, &d}, b{2, &c}, a{1, &b};
  Car **slow = nullptr, *lead = &a, *front = &a;
  for (int n = 2; n--;) lead = lead->behind;
  slow = &front;
  while (lead) { lead = lead->behind; slow = &(*slow)->behind; }
  *slow = (*slow)->behind;
  for (Car* p = front; p; p = p->behind) cout << p->no;
}
