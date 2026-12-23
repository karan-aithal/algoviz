// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> points = {1, 2, 3, 10, 11, 12};
  vector<int> centers = {1, 2};
  vector<int> label(points.size(), 0);
  for (int it = 0; it < 5; it++) {
    for (int i = 0; i < points.size(); i++)
      label[i] = abs(points[i] - centers[0]) <= abs(points[i] - centers[1]) ? 0 : 1;
    for (int k = 0; k < 2; k++) {
      int sum = 0, num = 0;
      for (int i = 0; i < points.size(); i++) if (label[i] == k) { sum += points[i]; num++; }
      if (num) centers[k] = sum / num;
    }
  }
  cout << centers[0] << " " << centers[1];
}
