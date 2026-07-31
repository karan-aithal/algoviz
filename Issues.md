1. pressing comile after changing selected file doesnt change the required input type, required for current file

2. clicking on errors in error tab needs to highlight to the line and file , where the error is present

3. code containing comma operator when initializing, multiple variables of the same type , throws an error, 

4. matrix input [[1,2,3],[4,5,6],[7,8,9]] , is treated as an array. any suggestion on how matrix can be inputted 


5. when adding input and clicking on compile for two sum , check if it will occur for any other files, including custom upload files as well


6. exapnd and dropdown arrows explorer , dont work as expected
, new file and new folder in explorer have the same icon , fix it
================== 
7. keep built- in algos dropdown closed instead of open 

8. Allow adjusting the editor , explorer, and visualizer panels , width , similar to codediveUI, including the design it has 

9. Concept , time space, variables panel and call stack panels on the right most same as codediveUI , merging with existing fucntionality if it exists.

10. if required, move inputs to below code editor , similar to code dive ui

11. Fix floating playback bar sue styles similar to coddive ui class--flex items-center gap-4 select-none

12. Code dive ui  

13. Anotate, open notepad, grid dots in visual screen 

14. Add Account feature and save worksapce for a particular account 

15. Speed up , caching , server client rendering, lazy loading, 

16. Search, Settings, 

Ouput all AskUserQuestion, with options and selected option

17. Add Caption for each step similar to class text-center text-[11px] font-mono px-6 py-3 rounded-2xl border bg-bg-1 shadow-lg leading-relaxed w-full border-border/50 text-fg of code dive ui 
replacing existing scene-host__caption scene-host__caption--info

18. Add Background Gemini image for Login/Sigup screen with overlay effect -- dark scrim , gradient fade , blur+dim 

19. Fix Timeline ,Statistics , error , console tabs , bottom part getting cut off

20. Add animations for every element in Visualizer when moving to next step similar to codedive ui 

21. Add similar animations to variables section when moving from one step to next step 

22. Allow controlling each step using left and right arrow keys and r to restart  

23. When zoom is 150% app looks correct make sure it is the same for all screens 

24. Fix scene-host__aggregates overlapping playback bar

25. Map data structure uses  what style ? replace it with code dive ui



Try to create a main for accepting inputs automatically based on params , and call function with these 

react-dom_client.js?v=41b76a7c:3539 Uncaught Error: Objects are not valid as a React child (found: object with keys {key, value}). If you meant to render a collection of children, use an array instead.
<span>		
(anonymous)	@	SceneRendererHost.tsx:90
ArrayWidget	@	SceneRendererHost.tsx:79
<ArrayWidget>		
(anonymous)	@	SceneRendererHost.tsx:434
<SceneRendererHost>		
(anonymous)	@	ScenePanel.tsx:19
<ScenePanel>		
(anonymous)	@	App.tsx:197
<App>		
(anonymous)	@	main.tsx:8

6. 

// C++ program for the above approach

#include <bits/stdc++.h>
using namespace std;

// Function to find the sum between 0 to n
long long sumN(long long n)
{
    return n * (n + 1) / 2;
}

// Function to calculate the subsequence sum
long long printKMissingSum(vector<int>& nums,
                           int k)
{
    set<int> s(nums.begin(), nums.end());
    int a, b, prev, cnt;

    // Create one variable ans
    long long ans = 0;

    // Loop to calculate the sum
    for (auto itr = s.begin();
         itr != s.end() && k > 0; itr++) {
        b = *itr;
        if (b < 0) {
            a = 0;
            prev = 0;
            continue;
        }

        a = (itr == s.begin() ? 0 : prev);
        cnt = b - 1 - a;

        if (cnt <= k) {
            ans += sumN(b - 1) - sumN(a);
            k -= cnt;
        }
        else {
            ans += sumN(a + k) - sumN(a);
            k -= k;
        }
        prev = b;
    }
    if (k > 0) {
        ans += sumN(prev + k) - sumN(prev);
        k -= k;
    }
    return ans;
}

// Driver code
int main()
{
    vector<int> arr = { -2, -3, -4 };
    int K = 2;

    cout << printKMissingSum(arr, K);
    return 0;
}

No function definitions found.