// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Expr { char op; double val; Expr *a, *b; };
double eval(Expr* e) {
  switch (e->op) {
    case '+': return eval(e->a) + eval(e->b);
    case '*': return eval(e->a) * eval(e->b);
    default: return e->val;
  }
}
int main() {
  Expr two{'n', 2, 0, 0}, three{'n', 3, 0, 0}, four{'n', 4, 0, 0};
  Expr sum{'+', 0, &two, &three}, all{'*', 0, &sum, &four};
  cout << eval(&all);
}
