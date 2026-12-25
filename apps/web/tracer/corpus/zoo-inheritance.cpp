// expect: 
#include <bits/stdc++.h>
using namespace std;
class Animal { protected: string name; public: Animal(string n) : name(n) {} virtual string say() { return "..."; } virtual ~Animal() = default; };
class Dog : public Animal { public: Dog() : Animal("dog") {} string say() override { return name + " woof"; } };
class Cow : public Animal { public: Cow() : Animal("cow") {} string say() override { return name + " moo"; } };
int main() {
  Dog d;
  Cow c;
  vector<Animal*> zoo = {&d, &c, &d};
  for (auto* a : zoo) cout << a->say() << "\n";
}
