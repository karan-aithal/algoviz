// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double w = 0.0, lr = 0.01;
  vector<double> loss;
  for (int epoch = 0; epoch < 20; epoch++) {
    double grad = 2 * (w - 3);
    w -= lr * grad;
    loss.push_back((w - 3) * (w - 3));
  }
  cout << (w > 0);
}
