// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Student { string name; vector<int> marks; };
char grade(double a) { return a >= 80 ? 'A' : a >= 65 ? 'B' : a >= 50 ? 'C' : 'F'; }
int main() {
  vector<Student> all = {{"Ann", {90, 85, 78}}, {"Bo", {60, 71, 55}}, {"Cy", {40, 52, 44}}};
  for (auto& s : all) {
    double sum = 0;
    for (int m : s.marks) sum += m;
    cout << s.name << ":" << grade(sum / s.marks.size()) << " ";
  }
}
