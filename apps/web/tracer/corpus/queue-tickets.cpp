// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Ticket { int id; string name; };
class Desk {
  queue<Ticket> line;
  int next = 1;
public:
  int take(string name) { line.push({next, name}); return next++; }
  string serve() { if (line.empty()) return "nobody"; string n = line.front().name; line.pop(); return n; }
};
int main() {
  Desk d;
  d.take("Ann"); d.take("Bo");
  cout << d.serve() << " ";
  d.take("Cy");
  cout << d.serve() << " " << d.serve() << " " << d.serve();
}
