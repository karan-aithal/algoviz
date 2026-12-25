// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
class Sorter {
  vector<int> data;
public:
  Sorter(vector<int> d) : data(d) {}
  void run() {
    bool swapped = true;
    int n = data.size();
    while (swapped) {
      swapped = false;
      for (int i = 1; i < n; i++) {
        if (data[i - 1] > data[i]) {
          swap(data[i - 1], data[i]);
          swapped = true;
        }
      }
      n--;
    }
  }
  void show() { for (int d : data) cout << d << ' '; }
};
int main() {
  Sorter s({5, 1, 4, 2, 8});
  s.run();
  s.show();
}
