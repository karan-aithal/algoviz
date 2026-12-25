// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Student { string name; vector<int> marks; };
int main() {
  vector<Student> all = {{"Ira", {80, 90, 70}}, {"Jon", {60, 75}}, {"Kai", {95, 85, 100, 90}}};
  string top;
  double high = 0;
  for (auto& s : all) {
    double sum = 0;
    for (int m : s.marks) sum += m;
    double avg = sum / s.marks.size();
    if (avg > high) { high = avg; top = s.name; }
  }
  cout << top << " " << high;
}
