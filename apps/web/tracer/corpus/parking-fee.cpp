// expect: 
#include <bits/stdc++.h>
using namespace std;
int fee(int minutes) {
  if (minutes <= 30) return 0;
  int hours = (minutes + 59) / 60;
  return min(hours * 3, 20);
}
int main() {
  int stays[] = {15, 45, 130, 600}, total_ = 0;
  for (int s : stays) { int f = fee(s); total_ += f; cout << s << "min=" << f << " "; }
  cout << total_;
}
