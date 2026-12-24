// expect: sorting:Counting sort
// allow: 
#include <bits/stdc++.h>
using namespace std;

int countSort(vector<int>& arr) {
    if (arr.empty()) return 0;
    
    int minVal = *min_element(arr.begin(), arr.end());
    int maxVal = *max_element(arr.begin(), arr.end());
    int range = maxVal - minVal + 1;
    
    vector<int> count(range, 0);
    for (int num : arr) {
        count[num - minVal]++;
    }
    
    vector<int> sortedArr;
    sortedArr.reserve(arr.size());
    for (int i = 0; i < range; ++i) {
        while (count[i] > 0) {
            sortedArr.push_back(i + minVal);
            count[i]--;
        }
    }
    
    arr = move(sortedArr);
    return arr.size();
}

int main() {
    vector<int> data = {4, 2, 2, 8, 3, 3, 1};
    countSort(data);
    for (int i = 0; i < data.size(); ++i) {
        cout << data[i] << (i == data.size() - 1 ? "" : " ");
    }
    cout << endl;
    return 0;
}
