// expect: 
#include <bits/stdc++.h>
using namespace std;
class Book {
  map<string, string> numbers;
public:
  void add(string n, string p) { numbers[n] = p; }
  void show() { for (auto& [n, p] : numbers) cout << n << ": " << p << "\n"; }
};
int main() {
  Book b;
  b.add("Ann", "111");
  b.add("Bob", "222");
  b.add("Ann", "333");
  b.show();
}
