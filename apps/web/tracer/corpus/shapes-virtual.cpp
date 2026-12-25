// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Shape { virtual double area() const = 0; virtual ~Shape() {} };
struct Circle : Shape { double r; Circle(double r) : r(r) {} double area() const override { return 3.14 * r * r; } };
struct Rect : Shape { double w, h; Rect(double w, double h) : w(w), h(h) {} double area() const override { return w * h; } };
int main() {
  vector<unique_ptr<Shape>> all;
  all.push_back(make_unique<Circle>(2));
  all.push_back(make_unique<Rect>(3, 4));
  double sum = 0;
  for (auto& s : all) sum += s->area();
  cout << sum;
}
