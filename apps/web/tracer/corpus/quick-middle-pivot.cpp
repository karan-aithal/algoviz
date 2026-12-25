// expect: sorting:Quick sort
#include <bits/stdc++.h>
using namespace std;
void quickSort(int arr[], int low, int high) {
  int i = low, j = high;
  int pivot = arr[(low + high) / 2];
  while (i <= j) {
    while (arr[i] < pivot) i++;
    while (arr[j] > pivot) j--;
    if (i <= j) {
      int tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      i++; j--;
    }
  }
  if (low < j) quickSort(arr, low, j);
  if (i < high) quickSort(arr, i, high);
}
int main() {
  int arr[] = {24, 8, 42, 75, 29, 77, 38, 57};
  quickSort(arr, 0, 7);
  for (int a : arr) cout << a << " ";
}
